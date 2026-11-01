"use client";

import gsap from "gsap";
import dynamic from "next/dynamic";
import { type KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { REDUCE_QUERY, registerWaypoint } from "@/components/flight/flight";
import { track } from "@/lib/analytics";
import { canRender3D } from "@/lib/webgl";
import { SysIcon } from "./SysIcon";
import type { LabelState } from "./SystemsScene";
import { NODE_H, NODE_W, SYSTEMS, VIEW_H, VIEW_W, layout } from "./systems-data";

const SystemsScene = dynamic(() => import("./SystemsScene"), { ssr: false });

const WIDE = "(min-width: 768px)";
const noop = () => () => {};
const watch = (q: string) => (cb: () => void) => {
  const m = window.matchMedia(q);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const watchWide = watch(WIDE);
const watchReduce = watch(REDUCE_QUERY);

/** Seconds per hop between stops, and the pause at each stop. */
const HOP = 0.75;
const DWELL = 0.5;

/**
 * Make your business move smarter. Pick a system and watch one sample item run through it:
 * the bird is the pulse, flying node to node, and the line it leaves lights the route.
 */
export function IntelligentSystems() {
  const [sel, setSel] = useState(0);
  const sys = SYSTEMS[sel];
  const { pos, edge } = useMemo(() => layout(sys), [sys]);

  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const nodes = useRef(new Map<string, SVGGElement>());
  const runs = useRef<(SVGPathElement | null)[]>([]);
  const steps = useRef<(HTMLLIElement | null)[]>([]);
  const marks = useRef<(HTMLSpanElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  /** Progress along the run: 0 at the first stop, run.length - 1 at the last; -1 before it starts. */
  const prog = useRef({ t: -1 });
  const tl = useRef<gsap.core.Timeline | null>(null);
  const seen = useRef(false);

  // The 3D stage: wide screens with capable WebGL; it loads as the section approaches and renders only while seen.
  const wide = useSyncExternalStore(watchWide, () => window.matchMedia(WIDE).matches, () => false);
  const capable = useSyncExternalStore(noop, canRender3D, () => false);
  const still = useSyncExternalStore(watchReduce, () => window.matchMedia(REDUCE_QUERY).matches, () => false);
  const use3D = wide && capable;
  const stage = useRef<HTMLDivElement>(null);
  const labels = useRef(new Map<string, HTMLDivElement>());
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const el = section.current;
    if (!el || !use3D) return;
    const nearIo = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "700px 0px" });
    const seenIo = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0 });
    nearIo.observe(el);
    seenIo.observe(el);
    return () => {
      nearIo.disconnect();
      seenIo.disconnect();
    };
  }, [use3D]);

  /** The scene reports where each tile is; the labels are ours to move. */
  const onLabel = useCallback((id: string, x: number, y: number, state: LabelState) => {
    const el = labels.current.get(id);
    if (!el) return;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    if (el.dataset.state !== state) el.dataset.state = state;
    el.style.opacity = "1";
  }, []);

  /** Paint the run's state straight onto the graph and the step list. */
  const apply = useCallback(() => {
    const { t } = prog.current;
    const at = Math.floor(t + 0.02);
    const n = sys.run.length;
    sys.run.forEach((stop, i) => {
      const state = t < 0 || i > at ? "idle" : i === at ? "active" : "done";
      nodes.current.get(stop.id)?.setAttribute("data-state", state);
      steps.current[i]?.setAttribute("data-state", state);
      if (i < n - 1) {
        const p = runs.current[i];
        if (p) p.style.strokeDashoffset = String(1 - Math.min(1, Math.max(0, t - i)));
      }
    });
  }, [sys]);

  const play = useCallback(() => {
    tl.current?.kill();
    const p = prog.current;
    const last = sys.run.length - 1;
    if (window.matchMedia(REDUCE_QUERY).matches) {
      p.t = last;
      apply();
      return;
    }
    p.t = 0;
    apply();
    const timeline = gsap.timeline({ onUpdate: apply });
    for (let i = 1; i <= last; i++) timeline.to(p, { t: i, duration: HOP, ease: "power1.inOut" }, `+=${DWELL}`);
    tl.current = timeline;
  }, [sys, apply]);

  // A new system: reset to idle, and run it at once if the visitor has already seen the section.
  useEffect(() => {
    prog.current.t = -1;
    apply();
    if (seen.current) play();
    return () => {
      tl.current?.kill();
    };
  }, [apply, play]);

  // First sight of the panel starts the first run.
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !seen.current) {
          seen.current = true;
          play();
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [play]);

  // The bird: perched on the stop, or flying the edge between two stops.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    return registerWaypoint({
      el,
      pose: (vw, vh) => {
        // In 3D the sculpted bird inside the scene carries the flight; the page's bird steps aside.
        const st = stage.current?.getBoundingClientRect();
        if (st && st.width > 0) return { x: st.left + st.width * 0.15, y: Math.min(Math.max(st.top, 84), vh * 0.88), h: 30, o: 0 };
        const g = svg.current;
        const t = Math.max(0, prog.current.t);
        const keep = (y: number) => Math.min(Math.max(y, 84), vh * 0.88);
        const wide = g && g.getBoundingClientRect().width > 0;
        if (!wide) {
          // Phones: the graph is the list, and the bird sits on the current stop's marker.
          const m = marks.current[Math.round(t)]?.getBoundingClientRect();
          if (!m) return null;
          return { x: m.left + m.width / 2, y: keep(m.top + m.height / 2), h: 22, o: 1, heading: 90 };
        }
        const ctm = g.getScreenCTM();
        if (!ctm) return null;
        const i = Math.floor(t);
        const f = t - i;
        const h = 30;
        if (f > 0.02 && runs.current[i]) {
          const path = runs.current[i]!;
          const len = path.getTotalLength();
          const a = path.getPointAtLength(f * len);
          const b = path.getPointAtLength(Math.min(len, f * len + 2));
          const s = new DOMPoint(a.x, a.y).matrixTransform(ctm);
          const s2 = new DOMPoint(b.x, b.y).matrixTransform(ctm);
          return { x: s.x, y: keep(s.y), h, o: 1, heading: (Math.atan2(s2.y - s.y, s2.x - s.x) * 180) / Math.PI };
        }
        const p = pos.get(sys.run[Math.round(t)].id)!;
        const s = new DOMPoint(p.x, p.y - NODE_H / 2 - 16).matrixTransform(ctm);
        return { x: s.x, y: keep(s.y), h, o: 1, heading: 0 };
      },
    });
  }, [pos, sys]);

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (i + d + SYSTEMS.length) % SYSTEMS.length;
    seen.current = true;
    setSel(next);
    tabs.current[next]?.focus();
  };

  return (
    <section ref={section} id="systems" data-studio="flight" className="studio-flight relative" aria-labelledby="systems-title">
      <div className="container-studio pt-24 pb-24 md:pt-36 md:pb-36">
        <div className="grid grid-cols-12 gap-x-6">
          <h2 id="systems-title" className="type-display col-span-12 md:col-span-8" style={{ fontSize: "var(--text-display)" }}>
            Make your business move smarter.
          </h2>
          <p className="col-span-12 mt-8 max-w-[30rem] self-end text-steel md:col-span-4 md:col-start-9 md:mt-0" style={{ fontSize: "var(--text-lead)", lineHeight: 1.45 }}>
            Agents and automations that take repetitive work off your team.
          </p>
        </div>

        <div role="tablist" aria-label="Systems" className="mt-16 flex gap-6 overflow-x-auto border-b border-rule-night md:mt-24 md:gap-10">
          {SYSTEMS.map((s, i) => (
            <button
              key={s.id}
              ref={(n) => {
                tabs.current[i] = n;
              }}
              role="tab"
              id={`tab-${s.id}`}
              aria-selected={i === sel}
              aria-controls="systems-panel"
              tabIndex={i === sel ? 0 : -1}
              onClick={() => {
                seen.current = true;
                track("system_demo_run", { system: s.id });
                if (i === sel) play();
                else setSel(i);
              }}
              onKeyDown={(e) => onTabKey(e, i)}
              className="sys-tab shrink-0 whitespace-nowrap pb-4 text-[0.9375rem]"
              style={{ minHeight: 44 }}
            >
              {s.tab}
            </button>
          ))}
        </div>

        <div ref={panel} id="systems-panel" role="tabpanel" aria-labelledby={`tab-${sys.id}`} className="pt-10 md:pt-14">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h3 className="type-display max-w-[40rem]" style={{ fontSize: "var(--text-display-s)", lineHeight: 1.05 }}>
              {sys.title}
            </h3>
            {/* The graph names each tool on wide screens */}
            <p className="type-meta text-steel md:hidden">{sys.tools.join(", ")}</p>
          </div>

          <div className="mt-10 grid grid-cols-12 gap-x-6 gap-y-10">
            {use3D ? (
              <div ref={stage} aria-hidden className="relative col-span-12 md:col-span-8" style={{ aspectRatio: "1000 / 600" }}>
                {/* The floor fades out toward the edges instead of stopping at the canvas */}
                <div className="sys3d-fade absolute inset-0">
                  {near ? <SystemsScene sys={sys} prog={prog} onLabel={onLabel} active={onScreen} still={still} /> : null}
                </div>
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  {sys.nodes.map((n) => (
                    <div
                      key={n.id}
                      ref={(el) => {
                        if (el) labels.current.set(n.id, el);
                        else labels.current.delete(n.id);
                      }}
                      className="sys3d-label"
                      data-state="idle"
                      style={{ opacity: 0 }}
                    >
                      <span className="flex items-center gap-1.5">
                        <SysIcon name={n.icon} className="h-4 w-4 shrink-0" />
                        {n.label}
                      </span>
                      {n.tool ? <span className="type-meta sys3d-tool">{n.tool}</span> : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
            <svg
              ref={svg}
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              className="col-span-12 hidden h-auto w-full overflow-visible md:col-span-8 md:block"
              aria-hidden
            >
              {sys.edges.map(([a, b]) => (
                <path key={`${a}-${b}`} d={edge(a, b)} className="sys-edge" fill="none" strokeWidth={1} />
              ))}
              {sys.run.slice(0, -1).map((stop, i) => (
                <path
                  key={`run-${stop.id}`}
                  ref={(n) => {
                    runs.current[i] = n;
                  }}
                  d={edge(stop.id, sys.run[i + 1].id)}
                  className="sys-run"
                  fill="none"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1 1"
                  style={{ strokeDashoffset: 1 }}
                />
              ))}
              {sys.nodes.map((n) => {
                const p = pos.get(n.id)!;
                return (
                  <g
                    key={n.id}
                    ref={(g) => {
                      if (g) nodes.current.set(n.id, g);
                      else nodes.current.delete(n.id);
                    }}
                    className="sys-node"
                    data-state="idle"
                    transform={`translate(${p.x} ${p.y})`}
                  >
                    <rect x={-NODE_W / 2} y={-NODE_H / 2} width={NODE_W} height={NODE_H} rx={2} strokeWidth={1} />
                    <text textAnchor="middle" y={n.tool ? -1 : 5} fontSize={15}>
                      {n.label}
                    </text>
                    {n.tool ? (
                      <text className="sys-tool" textAnchor="middle" y={14} fontSize={11}>
                        {n.tool}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </svg>
            )}

            <ol className="col-span-12 ml-1 border-l border-rule-night pl-7 md:col-span-4" role="list">
              {sys.run.map((stop, i) => (
                <li
                  key={stop.id}
                  ref={(n) => {
                    steps.current[i] = n;
                  }}
                  data-state="idle"
                  className="sys-step relative py-3"
                >
                  <span
                    ref={(n) => {
                      marks.current[i] = n;
                    }}
                    aria-hidden
                    className="sys-mark absolute top-[1.15rem] -left-[33px] block h-[9px] w-[9px] rounded-full"
                  />
                  {stop.says}
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-10 flex flex-col items-start gap-6 border-t border-rule-night pt-8 md:flex-row md:items-center md:justify-between">
            <p className="max-w-[38rem] text-steel" style={{ fontSize: "var(--text-small)" }}>
              Shown with sample data. Set up on your own accounts.
            </p>
            <button type="button" className="btn btn-secondary" onClick={play}>
              Run it again
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { REDUCE_QUERY, registerWaypoint } from "@/components/flight/flight";

const STAGES = [
  { name: "Discover", line: "We learn the business, the audience and what success looks like before anything is drawn.", ends: "Ends with a short brief we both sign off." },
  { name: "Define", line: "Scope, priorities and a plan with dates, so everyone knows what ships first.", ends: "Ends with a scope, timeline and estimate." },
  { name: "Design", line: "Structure first, then look and feel, reviewed with you at every step.", ends: "Ends with designs you can click through." },
  { name: "Build", line: "Clean, fast code on a live preview link you can open as it takes shape.", ends: "Ends with a working staging version." },
  { name: "Launch", line: "We test on real devices, set up analytics and go live together.", ends: "Ends with launch, handover and training." },
  { name: "Evolve", line: "After launch we measure, fix and improve, and plan what comes next.", ends: "Ends with ongoing support, if you want it." },
];

/** Where the bird reads the page, as a fraction of the viewport height. */
const READ_LINE = 0.5;
const SAMPLES = 240;

type Pt = { x: number; y: number };

/** A smooth curve through every point (Catmull-Rom as cubic Béziers). */
function curveThrough(pts: Pt[]) {
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

/**
 * From the first spark to something real. Six stages along one curved flight path; the bird
 * rides it at the reading line, drawing the line behind it, and each stage it passes turns to ink.
 */
export function FlightPath() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const route = useRef<SVGPathElement>(null);
  const flown = useRef<SVGPathElement>(null);
  const stages = useRef<(HTMLLIElement | null)[]>([]);
  const heads = useRef<(HTMLHeadingElement | null)[]>([]);
  const dots = useRef<(SVGCircleElement | null)[]>([]);
  /** The measured path: samples along it, the length at each stage's node, and its total length. */
  const geo = useRef({ samples: [] as { l: number; x: number; y: number }[], nodes: [] as number[], total: 0, narrow: false });

  // Measure: route the curve past each stage's heading, then sample it.
  useEffect(() => {
    const box = track.current;
    const s = svg.current;
    const r = route.current;
    const f = flown.current;
    if (!box || !s || !r || !f) return;
    const measure = () => {
      const b = box.getBoundingClientRect();
      const w = b.width;
      const h = b.height;
      const narrow = window.innerWidth < 768;
      const gutter = parseFloat(getComputedStyle(box).paddingLeft) || 20;
      s.setAttribute("viewBox", `0 0 ${w} ${h}`);
      const nodes: Pt[] = heads.current.map((el, i) => {
        const hr = el!.getBoundingClientRect();
        const y = hr.top - b.top + hr.height / 2;
        // Phones: a gentle weave in the margin beside the text (the track's own padding is the gutter).
        const x = narrow ? gutter + (i % 2 ? 26 : 6) : w * (i % 2 ? 0.36 : 0.64);
        return { x, y };
      });
      const start = narrow ? { x: gutter + 6, y: 0 } : { x: w * 0.86, y: 0 };
      const end = narrow ? { x: gutter + 6, y: h } : { x: w * 0.5, y: h };
      const d = curveThrough([start, ...nodes, end]);
      r.setAttribute("d", d);
      f.setAttribute("d", d);
      const total = r.getTotalLength();
      const samples = Array.from({ length: SAMPLES + 1 }, (_, i) => {
        const l = (i / SAMPLES) * total;
        const p = r.getPointAtLength(l);
        return { l, x: p.x, y: p.y };
      });
      // The length at each node: the sample nearest it.
      const nodeLens = nodes.map((n) => samples.reduce((best, p) => (Math.hypot(p.x - n.x, p.y - n.y) < Math.hypot(best.x - n.x, best.y - n.y) ? p : best)).l);
      nodes.forEach((n, i) => {
        dots.current[i]?.setAttribute("cx", String(n.x));
        dots.current[i]?.setAttribute("cy", String(n.y));
      });
      f.style.strokeDasharray = `${total} ${total}`;
      geo.current = { samples, nodes: nodeLens, total, narrow };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  // Each frame: how far along the path the reading line is, in path length and viewport pixels.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const reduce = window.matchMedia(REDUCE_QUERY);

    const locate = (vh: number) => {
      const { samples, total } = geo.current;
      if (!samples.length || !track.current) return null;
      const top = track.current.getBoundingClientRect();
      const target = vh * READ_LINE - top.top;
      let i = samples.findIndex((p) => p.y >= target);
      if (i < 0) i = samples.length - 1;
      const p = samples[i];
      const a = samples[Math.max(0, i - 2)];
      const c = samples[Math.min(samples.length - 1, i + 2)];
      const heading = (Math.atan2(c.y - a.y, c.x - a.x) * 180) / Math.PI;
      return { l: target <= 0 ? 0 : p.l, x: top.left + p.x, y: top.top + p.y, heading, total, left: top.left, topY: top.top };
    };

    const tick = () => {
      const at = locate(window.innerHeight);
      if (!at || !flown.current) return;
      const drawn = reduce.matches ? at.total : at.l;
      flown.current.style.strokeDashoffset = String(at.total - drawn);
      geo.current.nodes.forEach((nl, i) => {
        const reached = reduce.matches || drawn >= nl - 1;
        stages.current[i]?.setAttribute("data-reached", String(reached));
        dots.current[i]?.setAttribute("data-reached", String(reached));
      });
    };
    gsap.ticker.add(tick);

    const unregister = registerWaypoint({
      el,
      pose: (vw, vh) => {
        const at = locate(vh);
        if (!at) return null;
        const h = geo.current.narrow ? 24 : 40;
        if (reduce.matches) {
          // No scroll-linked flight: the bird waits at the last stage reached.
          const { nodes, samples } = geo.current;
          const reachedLen = [...nodes].reverse().find((nl) => nl <= at.l) ?? 0;
          const p = samples.reduce((best, s) => (Math.abs(s.l - reachedLen) < Math.abs(best.l - reachedLen) ? s : best));
          return { x: at.left + p.x, y: at.topY + p.y, h, o: 1, heading: 90, snap: true };
        }
        return { x: at.x, y: at.y, h, o: 1, heading: at.heading, tight: true };
      },
    });
    return () => {
      gsap.ticker.remove(tick);
      unregister();
    };
  }, []);

  return (
    <section ref={section} id="process" data-studio="editorial" className="studio-editorial relative" aria-labelledby="process-title">
      <div ref={track} className="container-studio relative">
        {/* The flight path: the full route as a hairline, the flown part drawn over it */}
        <svg ref={svg} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <path ref={route} fill="none" stroke="var(--color-rule)" strokeWidth={1} />
          <path ref={flown} fill="none" stroke="var(--color-lime-ink)" strokeWidth={1.5} strokeLinecap="round" />
          {STAGES.map((s, i) => (
            <circle
              key={s.name}
              ref={(n) => {
                dots.current[i] = n;
              }}
              r={4.5}
              className="fill-paper stroke-muted data-[reached=true]:fill-ink data-[reached=true]:stroke-ink"
              strokeWidth={1}
            />
          ))}
        </svg>

        <div className="relative grid grid-cols-12 gap-x-6 pt-24 pl-14 md:pt-36 md:pl-0">
          <h2 id="process-title" className="type-display col-span-12 md:col-span-7" style={{ fontSize: "var(--text-display)" }}>
            From the first spark to something real.
          </h2>
          <p className="col-span-12 mt-10 max-w-[32rem] text-ink-2 md:col-span-6" style={{ fontSize: "var(--text-lead)", lineHeight: 1.45 }}>
            Six stages, the same for a landing page or a full product. You always know where the work is and what comes next.
          </p>
        </div>

        <ol className="relative grid grid-cols-12 gap-x-6 pt-16 pb-24 pl-14 md:pt-28 md:pb-40 md:pl-0" role="list">
          {STAGES.map((s, i) => (
            <li
              key={s.name}
              ref={(n) => {
                stages.current[i] = n;
              }}
              data-reached="false"
              style={{ gridRow: i + 1 }}
              className={`group col-span-12 py-10 md:col-span-5 md:py-16 ${i % 2 ? "md:col-start-8" : "md:col-start-1"}`}
            >
              <span className="type-meta text-muted">{String(i + 1).padStart(2, "0")}</span>
              <h3
                ref={(n) => {
                  heads.current[i] = n;
                }}
                className="type-display mt-2 text-muted group-data-[reached=true]:text-ink"
                style={{ fontSize: "var(--text-display-s)", transition: "color var(--dur-long) var(--ease-out)" }}
              >
                {s.name}
              </h3>
              <p className="mt-4 max-w-[28rem] text-ink-2">{s.line}</p>
              <p className="mt-3 text-muted" style={{ fontSize: "var(--text-small)" }}>{s.ends}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

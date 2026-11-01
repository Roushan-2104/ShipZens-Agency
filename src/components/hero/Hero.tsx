"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Flightmark } from "@/components/brand/Flightmark";
import { HANDOFF_END, clamp01, handoffPoint, registerWaypoint, smoothstep } from "@/components/flight/flight";
import type { HeroExit } from "./BirdScene";

gsap.registerPlugin(useGSAP);

const BirdScene = dynamic(() => import("./BirdScene"), { ssr: false });

type Stage = "poster" | "scene";

let webglCache: boolean | null = null;
function canRender3D() {
  if (webglCache !== null) return webglCache;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData || (nav.deviceMemory ?? 8) < 4 || (navigator.hardwareConcurrency ?? 8) < 4) {
    return (webglCache = false);
  }
  try {
    const c = document.createElement("canvas");
    webglCache = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    webglCache = false;
  }
  return webglCache;
}

const noop = () => () => {};
const REDUCE = "(prefers-reduced-motion: reduce)";
function subscribeReduce(cb: () => void) {
  const m = window.matchMedia(REDUCE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

function useIndiaTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const trailPath = useRef<SVGPathElement>(null);
  // Server and first paint: the still poster. The client then decides about 3D.
  const use3D = useSyncExternalStore(noop, canRender3D, () => false);
  const still = useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE).matches, () => false);
  const [stage, setStage] = useState<Stage>("poster");
  // The sculpture is built once the page has loaded and the browser is idle, so the type and buttons
  // are usable first; the still Flightmark holds the stage until then.
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    if (!use3D) return;
    let handle = 0;
    const go = () => {
      const ric = window.requestIdleCallback;
      handle = ric ? ric(() => setIdle(true), { timeout: 2500 }) : window.setTimeout(() => setIdle(true), 600);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      if (window.cancelIdleCallback) window.cancelIdleCallback(handle);
      window.clearTimeout(handle);
    };
  }, [use3D]);
  const [active, setActive] = useState(true);
  const time = useIndiaTime();

  // Stop rendering the scene once the hero leaves the screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onReady = useCallback(() => setStage("scene"), []);

  /**
   * The scroll exit. As the hero leaves, the 3D bird flies to the handoff point and flattens into the
   * Flightmark; the canvas and its flight line fade, and the persistent SVG bird takes over in place.
   */
  const exit = useRef<HeroExit>({ e: 0, x: 0, y: 0, h: 44 });
  const sceneFade = useRef<HTMLDivElement>(null);
  const trailFade = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const section = root.current;
    if (!section) return;
    let raf = 0;
    const update = () => {
      const r = section.getBoundingClientRect();
      const e = clamp01(-r.top / (r.height * HANDOFF_END));
      const hp = handoffPoint(window.innerWidth, window.innerHeight);
      exit.current = { e, x: hp.x - r.left, y: hp.y - r.top, h: hp.h };
      // Under reduced motion the sculpture stays put and simply scrolls away with the page.
      const moving = !still;
      if (sceneFade.current) sceneFade.current.style.opacity = moving ? String(1 - smoothstep(0.86, 1, e)) : "1";
      if (trailFade.current) trailFade.current.style.opacity = moving ? String(1 - smoothstep(0.1, 0.6, e)) : "1";
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const unregister = registerWaypoint({
      el: section,
      pose: (vw, vh) => {
        const hp = handoffPoint(vw, vh);
        return { x: hp.x, y: hp.y, h: hp.h, o: still ? 0 : smoothstep(0.86, 1, exit.current.e), snap: true, heading: 0 };
      },
    });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      unregister();
    };
  }, [still]);

  // The text block, measured in the section's own pixels, so the flight line can route around it.
  const textBlock = useRef<HTMLDivElement>(null);
  const avoid = useRef({ left: 0, top: 0, right: 0, bottom: 0, w: 0, h: 0 });
  useEffect(() => {
    const section = root.current;
    const block = textBlock.current;
    if (!section || !block) return;
    const measure = () => {
      const s = section.getBoundingClientRect();
      const b = block.getBoundingClientRect();
      avoid.current = { left: b.left - s.left, top: b.top - s.top, right: b.right - s.left, bottom: b.bottom - s.top, w: s.width, h: s.height };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    ro.observe(block);
    return () => ro.disconnect();
  }, []);

  /**
   * The flight line: from below the frame (from the left edge on phones) to the bird's tail,
   * every control point kept clear of the type.
   */
  const onTrail = useCallback((tail: { x: number; y: number }, behind: { x: number; y: number }, drawn: number) => {
    const path = trailPath.current;
    if (!path) return;
    const { right, top, bottom, w, h } = avoid.current;
    const { x, y } = tail;
    // The last control point sits behind the tail on the body axis, so the line arrives between the prongs.
    const c2: [number, number] = [behind.x, behind.y];
    let s: [number, number];
    let c1: [number, number];
    if (w < 768) {
      const ceil = top - 24;
      s = [-12, Math.min(y + h * 0.06, ceil)];
      c1 = [w * 0.12, Math.min(y + h * 0.06, ceil)];
      c2[1] = Math.min(c2[1], ceil);
    } else {
      const clearX = right + 48;
      const below = bottom + 32;
      const keep = (p: [number, number]): [number, number] => [p[1] < below ? Math.max(p[0], clearX) : p[0], p[1]];
      s = keep([behind.x - w * 0.06, h + 12]);
      c1 = keep([behind.x - w * 0.05, h * 0.78]);
      const k = keep(c2);
      c2[0] = k[0];
    }
    path.setAttribute("d", `M ${s[0]} ${s[1]} C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${x} ${y}`);
    path.style.strokeDashoffset = String(1 - drawn);
  }, []);

  // Text: one settle, already readable in the first second; never a loading screen.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-line]", { yPercent: 105, duration: 1.1, ease: "power4.out", stagger: 0.09, delay: 0.15 });
        gsap.from("[data-rise]", { opacity: 0, y: 12, duration: 0.8, ease: "power3.out", stagger: 0.08, delay: 0.55 });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-studio="flight" className="studio-flight hero-room relative isolate overflow-hidden" style={{ minHeight: "max(100svh, 640px)" }} aria-labelledby="hero-title">
      {/* Stage: the still Flightmark first, the 3D scene over it once ready */}
      <div className="absolute inset-0 -z-10" aria-hidden>
        {stage === "poster" ? (
          <div className="absolute inset-0 flex items-start justify-center pt-[16svh] md:items-center md:justify-end md:pt-0 md:pr-[9vw]">
            <Flightmark className="w-[58vw] max-w-[300px] text-graphite md:w-[34vw] md:max-w-[520px]" style={{ transform: "rotate(-6deg)" }} />
          </div>
        ) : null}
        {/* The flight line: 2D and behind the bird, so it reads as a contrail running into the tail */}
        <svg ref={trailFade} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <path
            ref={trailPath}
            fill="none"
            stroke="var(--color-lime)"
            strokeWidth={1.5}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            style={{ strokeDashoffset: 1 }}
          />
        </svg>
        {use3D && idle ? (
          <div ref={sceneFade} className="absolute inset-0">
            <div className="absolute inset-0" style={{ opacity: stage === "scene" ? 1 : 0, transition: "opacity 700ms var(--ease-out)" }}>
              <BirdScene still={still} onReady={onReady} active={active} onTrail={onTrail} exit={exit} />
            </div>
          </div>
        ) : null}
        {/* Keeps the headline legible over the scene on small screens */}
        <div className="absolute inset-x-0 bottom-0 h-[55%] md:hidden" style={{ background: "linear-gradient(to top, var(--color-night) 35%, transparent)" }} />
      </div>

      <div className="container-studio relative flex flex-col justify-end md:justify-center" style={{ minHeight: "max(100svh, 640px)", paddingTop: 120, paddingBottom: 120 }}>
        <div ref={textBlock} className="w-fit max-w-[min(100%,52rem)]">
          <h1 id="hero-title" className="type-display" style={{ fontSize: "var(--text-display-xl)" }}>
            <span className="block overflow-hidden pb-[0.06em]"><span data-line className="block">We make</span></span>
            <span className="block overflow-hidden pb-[0.06em]"><span data-line className="block">ambitious</span></span>
            <span className="block overflow-hidden pb-[0.06em]"><span data-line className="block">ideas move.</span></span>
          </h1>
          <p className="mt-6 max-w-[36rem] text-steel md:mt-8" style={{ fontSize: "var(--text-lead)", lineHeight: 1.45 }}>
            Websites, products and AI systems, designed and built to ship.
          </p>
          <div data-rise className="mt-8 flex flex-wrap gap-3 md:mt-10">
            <Link href="/contact" className="btn btn-primary">Start a project</Link>
            <a href="#lab" className="btn btn-secondary">See the Lab</a>
          </div>
        </div>
      </div>

      {/* Corner annotations */}
      <div className="container-studio pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between pb-6 md:pb-8">
        <p data-rise className="text-steel" style={{ fontSize: "var(--text-meta)" }}>
          Independent digital studio, worldwide
          <span className="block md:inline md:pl-3">
            Working from India{time ? <>, <span className="type-meta">{time} IST</span></> : null}
          </span>
        </p>
        <p data-rise className="hidden items-center gap-3 text-steel md:flex" style={{ fontSize: "var(--text-meta)" }}>
          Scroll
          <span className="block h-10 w-px bg-steel/40" />
        </p>
      </div>
    </section>
  );
}

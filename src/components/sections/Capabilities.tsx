"use client";

import gsap from "gsap";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ACTIVE_LINE, REDUCE_QUERY, clamp01, registerWaypoint } from "@/components/flight/flight";
import { useNearViewport } from "@/lib/near";
import { CapabilityVisual, type VisualKind } from "./CapabilityVisual";

const watchReduce = (cb: () => void) => {
  const m = window.matchMedia(REDUCE_QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

const CAPABILITIES: { name: string; line: string; items: string[]; visual: VisualKind }[] = [
  {
    visual: "brand",
    name: "Brand & Identity",
    line: "Names, marks and systems that make you recognisable at a glance.",
    items: ["Brand strategy", "Identity systems", "Creative direction"],
  },
  {
    visual: "web",
    name: "Websites & Digital Experiences",
    line: "Sites and stores that load fast and turn visitors into conversations.",
    items: ["Marketing websites", "Shopify stores", "Interactive experiences"],
  },
  {
    visual: "product",
    name: "Product Engineering",
    line: "From first sketch to working MVP, then the platform it grows into.",
    items: ["UX and UI design", "MVPs and web apps", "Scalable platforms"],
  },
  {
    visual: "ai",
    name: "AI & Automation",
    line: "Agents and workflows that take repetitive work off your team.",
    items: ["AI agents", "Workflow automation", "Integrations"],
  },
];

/** How far the opening line is drawn, 0 to 1: it starts as the section takes the screen. */
function lineProgress(top: number, vh: number) {
  return clamp01((vh * ACTIVE_LINE - top) / (vh * 0.35));
}

/**
 * Different disciplines, one direction. The bird arrives drawing the flight line that opens the
 * section, then glides to whichever capability is active; the active name widens to full Expanded.
 */
export function Capabilities() {
  const section = useRef<HTMLElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const names = useRef<(HTMLSpanElement | null)[]>([]);
  const indexes = useRef<(HTMLSpanElement | null)[]>([]);
  const visuals = useRef<(HTMLDivElement | null)[]>([]);
  const [scrolled, setScrolled] = useState(-1);
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? scrolled;
  const near = useNearViewport(section);
  const still = useSyncExternalStore(watchReduce, () => window.matchMedia(REDUCE_QUERY).matches, () => false);
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  // Scroll: draw the opening line and track the row at the reading line.
  useEffect(() => {
    const reduce = window.matchMedia(REDUCE_QUERY);
    let last = -2;
    const tick = () => {
      const el = line.current;
      if (!el || !near.current) return;
      const vh = window.innerHeight;
      const d = reduce.matches ? 1 : lineProgress(el.getBoundingClientRect().top, vh);
      el.style.transform = `scaleX(${d})`;
      let idx = -1;
      rows.current.forEach((r, i) => {
        if (r && r.getBoundingClientRect().top < vh * 0.5) idx = i;
      });
      if (idx !== last) {
        last = idx;
        setScrolled(idx);
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [near]);

  // The bird: on the tip of the line while it draws, then beside the active capability.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const reduce = window.matchMedia(REDUCE_QUERY);
    return registerWaypoint({
      el,
      pose: (vw, vh) => {
        const narrow = vw < 768;
        const h = narrow ? 24 : 40;
        const a = activeRef.current;
        if (a < 0) {
          // The line grows leftward from the right edge, so its left edge is the tip.
          const r = line.current!.getBoundingClientRect();
          const d = reduce.matches ? 1 : lineProgress(r.top, vh);
          const x = Math.max(r.left - h * 0.45, h * 0.75);
          return { x, y: r.top + r.height / 2, h, o: 1, heading: 180, tight: d > 0 && d < 1 };
        }
        if (narrow) {
          const r = indexes.current[a]!.getBoundingClientRect();
          return { x: r.right + 14 + h * 0.5, y: r.top + r.height / 2 - 3, h, o: 1, heading: 0 };
        }
        // Perched on the top edge of the active discipline's visual.
        const v = visuals.current[a]!.getBoundingClientRect();
        return { x: v.left + h * 0.9, y: Math.max(v.top - h * 0.55, 84), h, o: 1, heading: 0 };
      },
    });
  }, []);

  return (
    <section ref={section} id="capabilities" data-studio="editorial" className="studio-editorial cut-in relative" aria-labelledby="capabilities-title">
      <div className="container-studio pt-16">
        {/* The flight line from the hero, drawn into this section by the bird */}
        <div ref={line} aria-hidden className="h-[1.5px] origin-right bg-lime-ink" style={{ transform: "scaleX(0)" }} />

        <div className="grid grid-cols-12 gap-x-6 pt-20 md:pt-32">
          <h2 id="capabilities-title" className="type-display col-span-12 md:col-span-8" style={{ fontSize: "var(--text-display)" }}>
            Different disciplines.
            <br />
            One direction.
          </h2>
          <p className="col-span-12 mt-8 max-w-[30rem] self-end text-ink-2 md:col-span-4 md:col-start-9 md:mt-0" style={{ fontSize: "var(--text-lead)", lineHeight: 1.45 }}>
            Brand, websites, products and AI from one small team, so every piece points the same way.
          </p>
        </div>

        <ol className="mt-16 border-b border-rule md:mt-24" role="list" onPointerLeave={() => setHovered(null)}>
          {CAPABILITIES.map((c, i) => {
            const on = active === i;
            return (
              <li
                key={c.name}
                ref={(n) => {
                  rows.current[i] = n;
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setHovered(i);
                }}
                className="grid grid-cols-12 gap-x-6 border-t border-rule py-8 md:grid-rows-[auto_1fr] md:py-12"
              >
                <span
                  ref={(n) => {
                    indexes.current[i] = n;
                  }}
                  className="type-meta col-span-12 self-start justify-self-start text-muted md:col-span-1 md:pt-3"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3
                  className="col-span-12 mt-3 md:col-span-6 md:col-start-2 md:mt-0"
                  style={{
                    fontSize: "var(--text-display-s)",
                    lineHeight: 1.02,
                    letterSpacing: "-0.03em",
                    fontVariationSettings: `"wdth" ${on ? 125 : 104}`,
                    color: on ? "var(--color-ink)" : "var(--color-muted)",
                    transition: "font-variation-settings var(--dur-long) var(--ease-out), color var(--dur-long) var(--ease-out)",
                  }}
                >
                  <span
                    ref={(n) => {
                      names.current[i] = n;
                    }}
                  >
                    {c.name}
                  </span>
                </h3>
                <div className="col-span-12 mt-4 md:col-span-6 md:col-start-2 md:row-start-2 md:mt-6">
                  <p className="max-w-[30rem] text-ink-2">{c.line}</p>
                  <ul className="mt-4 flex flex-col gap-1 text-muted" style={{ fontSize: "var(--text-small)" }} role="list">
                    {c.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
                {/* Each discipline's own live visual */}
                <div
                  ref={(n) => {
                    visuals.current[i] = n;
                  }}
                  className="cap-visual col-span-12 mt-8 aspect-[16/9] overflow-hidden md:col-span-5 md:col-start-8 md:row-span-2 md:row-start-1 md:mt-0 md:aspect-[4/3]"
                  data-on={on}
                >
                  <CapabilityVisual kind={c.visual} active={on} still={still} />
                </div>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-col items-start gap-6 py-16 md:flex-row md:items-center md:justify-between md:py-24">
          <p className="max-w-[34rem] text-ink-2" style={{ fontSize: "var(--text-lead)", lineHeight: 1.45 }}>
            Not sure which you need? Most projects use two or three. We&apos;ll help you choose.
          </p>
          <Link href="/contact" className="btn btn-secondary">Start a project</Link>
        </div>
      </div>
    </section>
  );
}

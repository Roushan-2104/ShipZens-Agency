"use client";

import { useEffect, useRef } from "react";
import { registerWaypoint } from "@/components/flight/flight";

const PILLARS = [
  { name: "Vision", line: "We start with what it is for." },
  { name: "Craft", line: "Care down to the last state." },
  { name: "Engineering", line: "Fast, accessible code that lasts." },
  { name: "Momentum", line: "Short loops and live previews." },
];

/** We're builders at heart. Who we are, how we work, and what we hold to; the bird rests on the headline. */
export function About() {
  const section = useRef<HTMLElement>(null);
  const title = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    return registerWaypoint({
      el,
      pose: (vw, vh) => {
        const rects = title.current?.getClientRects();
        if (!rects?.length) return null;
        const last = rects[rects.length - 1];
        const h = vw < 768 ? 26 : 40;
        const y = Math.min(Math.max(last.top + last.height * 0.45, 84), vh * 0.88);
        return { x: Math.min(last.right + 20 + h * 0.5, vw - h), y, h, o: 1, heading: 0 };
      },
    });
  }, []);

  return (
    <section ref={section} id="about" data-studio="editorial" className="studio-editorial cut-out relative border-t border-rule" aria-labelledby="about-title">
      <div className="container-studio pt-28 pb-28 md:pt-52 md:pb-44">
        <div className="grid grid-cols-12 gap-x-6">
          <h2 id="about-title" className="type-display col-span-12 md:col-span-7" style={{ fontSize: "var(--text-display)" }}>
            <span ref={title}>We&apos;re builders at heart.</span>
          </h2>
          <div className="col-span-12 mt-10 flex flex-col gap-5 text-ink-2 md:col-span-5 md:col-start-8 md:mt-3" style={{ fontSize: "var(--text-lead)", lineHeight: 1.5 }}>
            <p>
              Design and engineering for ideas that shouldn&apos;t stay ideas. We&apos;re a small team in India working with clients anywhere, and the
              people you talk to are the people doing the work.
            </p>
          </div>
        </div>

        <ul className="mt-20 grid grid-cols-1 gap-x-6 gap-y-10 border-t border-rule pt-10 sm:grid-cols-2 md:mt-28 md:grid-cols-4" role="list">
          {PILLARS.map((p) => (
            <li key={p.name}>
              <h3 className="type-display" style={{ fontSize: "clamp(1.5rem, 2.2vw, 2rem)", lineHeight: 1.1 }}>
                {p.name}
              </h3>
              <p className="mt-3 max-w-[22rem] text-ink-2">{p.line}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

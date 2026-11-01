"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { registerWaypoint } from "@/components/flight/flight";
import { SiteFooter } from "@/components/nav/SiteFooter";

/**
 * The landing: the last call to action, where the bird comes down beside the button and stays,
 * and the footer beneath it.
 */
export function Landing() {
  const section = useRef<HTMLElement>(null);
  const action = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    return registerWaypoint({
      el,
      pose: (vw, vh) => {
        const b = action.current?.getBoundingClientRect();
        if (!b) return null;
        const narrow = vw < 768;
        const h = narrow ? 30 : 40;
        // Landed: just above the button's top edge at its left end, wings settled.
        const y = Math.min(Math.max(b.top - h * 0.62, 84), vh * 0.9);
        return { x: b.left + h * 0.7, y, h, o: 1, heading: -4 };
      },
    });
  }, []);

  return (
    <section ref={section} id="landing" data-studio="flight" className="studio-flight hero-room relative" aria-labelledby="landing-title">
      <div className="container-studio pt-28 md:pt-44">
        <h2 id="landing-title" className="type-display max-w-[16ch]" style={{ fontSize: "var(--text-display-xl)" }}>
          Have something ambitious in mind?
        </h2>
        <p className="mt-8 max-w-[34rem] text-steel" style={{ fontSize: "var(--text-lead)", lineHeight: 1.45 }}>
          Let&apos;s turn your next idea into something real.
        </p>
        <div className="mt-14 flex flex-wrap gap-3 md:mt-16">
          <Link ref={action} href="/contact" className="btn btn-primary">
            Start a project
          </Link>
          <Link href="/contact#book" className="btn btn-secondary">
            Book a discovery call
          </Link>
        </div>
        <div className="mt-32 md:mt-48">
          <SiteFooter />
        </div>
      </div>
    </section>
  );
}

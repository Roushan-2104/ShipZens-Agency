"use client";

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Logo } from "@/components/brand/Logo";
import { registerWaypoint } from "@/components/flight/flight";

const noop = () => () => {};

const LINKS = [
  { href: "#capabilities", label: "Capabilities" },
  { href: "#process", label: "Process" },
  { href: "#systems", label: "AI systems" },
  { href: "#lab", label: "Lab" },
  { href: "#about", label: "About" },
];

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

  // The year is read in the browser only, so the static page never bakes in a stale one.
  const year = useSyncExternalStore(noop, () => new Date().getFullYear(), () => null);

  return (
    <section ref={section} id="contact" data-studio="flight" className="studio-flight hero-room relative" aria-labelledby="landing-title">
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

        <footer className="mt-32 border-t border-rule-night pt-12 pb-10 md:mt-48 md:pt-16">
          <div className="flex flex-col gap-12 md:flex-row md:items-start md:justify-between">
            <Link href="/" aria-label="Shipzens, home" className="block w-fit">
              <Logo className="h-auto w-[min(100%,520px)]" title="Shipzens" />
            </Link>
            <nav aria-label="Footer">
              <ul className="flex flex-col gap-2" role="list">
                {LINKS.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="nav-link">
                      {l.label}
                    </a>
                  </li>
                ))}
                <li>
                  <Link href="/contact" className="nav-link">
                    Contact
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
          <div className="mt-16 flex flex-col gap-3 text-steel md:flex-row md:justify-between" style={{ fontSize: "var(--text-meta)" }}>
            <p>&copy; {year ? `${year} ` : ""}Shipzens. Ideas in motion, built to ship.</p>
            <a href="#top" className="nav-link w-fit">
              Back to the top
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}

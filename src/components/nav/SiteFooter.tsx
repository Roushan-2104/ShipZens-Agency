"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Logo } from "@/components/brand/Logo";
import { CookieSettings } from "@/components/consent/ConsentBanner";

const noop = () => () => {};

const LINKS = [
  { href: "/#capabilities", label: "Capabilities" },
  { href: "/#process", label: "Process" },
  { href: "/#systems", label: "AI systems" },
  { href: "/#lab", label: "Lab" },
  { href: "/#about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** The footer on every page: the full logo, the site's sections and the small print. Sits on night. */
export function SiteFooter() {
  // The year is read in the browser only, so the static page never bakes in a stale one.
  const year = useSyncExternalStore(noop, () => new Date().getFullYear(), () => null);

  return (
    <footer className="border-t border-rule-night pt-12 pb-10 md:pt-16">
      <div className="flex flex-col gap-12 md:flex-row md:items-start md:justify-between">
        <Link href="/" aria-label="Shipzens, home" className="block w-fit">
          <Logo className="h-auto w-[min(100%,520px)]" title="Shipzens" />
        </Link>
        <nav aria-label="Footer">
          <ul className="flex flex-col gap-2" role="list">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="nav-link">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="mt-16 flex flex-col gap-4 text-steel md:flex-row md:items-center md:justify-between" style={{ fontSize: "var(--text-meta)" }}>
        <p>&copy; {year ? `${year} ` : ""}Shipzens. Ideas in motion, built to ship.</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2" role="list">
          <li>
            <Link href="/privacy" className="nav-link">
              Privacy
            </Link>
          </li>
          <li>
            <Link href="/terms" className="nav-link">
              Terms
            </Link>
          </li>
          <li>
            <CookieSettings />
          </li>
          <li>
            <a href="#top" className="nav-link">
              Back to the top
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}

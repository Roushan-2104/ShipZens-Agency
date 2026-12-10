"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";

// Work joins the bar once there is real client work to show (see DESIGN.md, content rules).
const LINKS = [
  { href: "/#capabilities", label: "Capabilities" },
  { href: "/#process", label: "Process" },
  { href: "/#lab", label: "Lab" },
  { href: "/#about", label: "About" },
];

type Studio = "flight" | "editorial";

/** The studio of the section under the bar, read from each section's data-studio. */
function studioAt(y: number): Studio {
  for (const el of document.querySelectorAll<HTMLElement>("[data-studio]")) {
    const r = el.getBoundingClientRect();
    if (r.top <= y && r.bottom > y) return el.dataset.studio === "editorial" ? "editorial" : "flight";
  }
  return "flight";
}

/**
 * Transparent over the hero; once the page moves, a solid surface in the studio of the section
 * beneath it, a little shorter. Full-screen menu on small screens.
 */
export function SiteNav() {
  const [solid, setSolid] = useState(false);
  const [studio, setStudio] = useState<Studio>("flight");
  const [open, setOpen] = useState(false);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setSolid(window.scrollY > 24);
        setStudio(studioAt(36));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const surface = solid && !open;
  // Ink over porcelain sections even while the bar is still transparent; the open menu is always night.
  const light = !open && studio === "editorial";

  return (
    <header
      className={`fixed inset-x-0 top-0 ${light ? "studio-editorial" : ""}`}
      style={{
        zIndex: "var(--z-sticky-nav)",
        color: light ? "var(--color-ink)" : "var(--color-porcelain)",
        background: surface ? (light ? "var(--color-paper)" : "var(--color-night)") : "transparent",
        borderBottom: `1px solid ${surface ? (light ? "var(--color-rule)" : "var(--color-rule-night)") : "transparent"}`,
        transition:
          "background-color var(--dur-long) var(--ease-out), border-color var(--dur-long) var(--ease-out), color var(--dur-long) var(--ease-out)",
      }}
    >
      <nav
        className="container-studio flex items-center justify-between"
        style={{ height: surface ? 60 : 72, transition: "height var(--dur-long) var(--ease-out)" }}
        aria-label="Main"
      >
        <Link href="/" className="relative" style={{ zIndex: 2 }} aria-label="Shipzens, home">
          <Logo className="h-[18px] w-auto md:h-[20px]" title="Shipzens" />
        </Link>

        <ul className="hidden items-center gap-8 md:flex" role="list">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="nav-link text-[0.9375rem]">{l.label}</a>
            </li>
          ))}
          <li>
            <Link href="/contact" className="btn btn-secondary" style={{ height: 40 }}>Start a project</Link>
          </li>
        </ul>

        <button
          ref={toggle}
          type="button"
          className="relative text-[0.9375rem] md:hidden"
          style={{ zIndex: 2, minHeight: 44, minWidth: 44 }}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      <div
        id="site-menu"
        hidden={!open}
        data-lenis-prevent
        className="studio-flight fixed inset-0 md:hidden"
        style={{ zIndex: 1 }}
      >
        <div className="container-studio flex h-full flex-col justify-between pt-[120px] pb-10">
          <ul role="list" className="flex flex-col gap-2">
            {LINKS.map((l, i) => (
              <li key={l.href}>
                <a
                  ref={i === 0 ? firstLink : undefined}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="type-display block py-1"
                  style={{ fontSize: "clamp(2.5rem, 12vw, 4rem)" }}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <Link href="/contact" onClick={() => setOpen(false)} className="btn btn-primary w-full">Start a project</Link>
        </div>
      </div>
    </header>
  );
}

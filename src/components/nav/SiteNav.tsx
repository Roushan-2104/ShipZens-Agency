"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";

const LINKS = [
  { href: "#work", label: "Work" },
  { href: "#capabilities", label: "Capabilities" },
  { href: "#lab", label: "Lab" },
  { href: "#about", label: "About" },
];

/** Transparent over the hero, a solid surface once the page moves. Full-screen menu on small screens. */
export function SiteNav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setSolid(window.scrollY > 24));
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

  return (
    <header
      className="fixed inset-x-0 top-0 text-porcelain"
      style={{
        zIndex: "var(--z-sticky-nav)",
        background: solid && !open ? "var(--color-night)" : "transparent",
        borderBottom: `1px solid ${solid && !open ? "var(--color-rule-night)" : "transparent"}`,
        transition: "background-color var(--dur-long) var(--ease-out), border-color var(--dur-long) var(--ease-out)",
      }}
    >
      <nav className="container-studio flex h-[72px] items-center justify-between" aria-label="Main">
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
            <a href="#contact" className="btn btn-secondary" style={{ height: 40 }}>Let&apos;s talk</a>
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
        className="fixed inset-0 bg-night md:hidden"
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
          <a href="#contact" onClick={() => setOpen(false)} className="btn btn-primary w-full">Start a project</a>
        </div>
      </div>
    </header>
  );
}

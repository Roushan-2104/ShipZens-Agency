"use client";

import gsap from "gsap";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Flightmark } from "@/components/brand/Flightmark";
import { registerWaypoint } from "@/components/flight/flight";

type Status = "LIVE" | "IN DEVELOPMENT" | "EXPERIMENT" | "CONCEPT";

/** The six cities Rechitta briefs at once, at 04:11 UTC today, in their own time. */
const CITIES = [
  { name: "London", tz: "Europe/London" },
  { name: "Paris", tz: "Europe/Paris" },
  { name: "Moscow", tz: "Europe/Moscow" },
  { name: "Riyadh", tz: "Asia/Riyadh" },
  { name: "Mumbai", tz: "Asia/Kolkata" },
  { name: "Shanghai", tz: "Asia/Shanghai" },
];

function cityTimes() {
  const at = new Date();
  at.setUTCHours(4, 11, 0, 0);
  return CITIES.map((c) => ({
    name: c.name,
    time: new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: c.tz }).format(at),
  }));
}

/* ---- Covers: typographic, drawn from each project's own direction; no stand-in screenshots ---- */

function LajjhaCover() {
  return (
    <div className="lab-cover-lajjha flex h-full flex-col justify-between p-6 md:p-8">
      <span className="lab-gold-rule block h-px w-16" />
      <p lang="hi" className="lab-gold leading-none" style={{ fontSize: "clamp(4rem, 9vw, 8.5rem)" }}>
        लज्जा
      </p>
      <p className="lab-gold text-[0.9375rem]">Heritage, turned up.</p>
    </div>
  );
}

function AllureCover() {
  return (
    <div className="lab-cover-allure flex h-full flex-col justify-between p-6 md:p-8">
      <p className="type-display leading-none" style={{ fontSize: "clamp(2.25rem, 4.4vw, 4rem)", fontVariationSettings: '"wdth" 70' }}>
        Allure
        <br />
        Interiors
      </p>
      <ul className="flex flex-col gap-1 text-[0.9375rem]" role="list">
        <li>Homeowners</li>
        <li>Designers</li>
        <li>Builders</li>
      </ul>
    </div>
  );
}

function RechittaCover() {
  const [times, setTimes] = useState<{ name: string; time: string }[] | null>(null);
  useEffect(() => {
    // Local times depend on today's daylight-saving rules, so they are worked out in the browser.
    const id = requestAnimationFrame(() => setTimes(cityTimes()));
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div className="lab-cover-rechitta flex h-full flex-col justify-between p-6 md:p-8">
      <p className="type-meta" style={{ fontSize: "clamp(2.5rem, 5.4vw, 4.75rem)", lineHeight: 1 }}>
        04:11 UTC
      </p>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-[0.875rem]" role="list">
        {(times ?? CITIES.map((c) => ({ name: c.name, time: "--:--" }))).map((c) => (
          <li key={c.name} className="flex justify-between gap-3">
            <span>{c.name}</span>
            <span className="type-meta">{c.time}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FlightmarkCover() {
  return (
    <div className="studio-flight grid h-full place-items-center bg-graphite p-6 text-atmosphere">
      <Flightmark variant="outline" className="h-auto w-[46%]" />
    </div>
  );
}

const PROJECTS: { name: string; status: Status; kind: string; line: string; cover: ReactNode; span: string; ratio: string }[] = [
  {
    name: "Lajjha",
    status: "CONCEPT",
    kind: "3D storytelling store",
    line: "An unsolicited reimagining of a jewellery label's store: four real pieces modelled in 3D, with a simple shop beneath.",
    cover: <LajjhaCover />,
    span: "md:col-span-7",
    ratio: "aspect-[4/3]",
  },
  {
    name: "Allure Interiors",
    status: "CONCEPT",
    kind: "Investor prototype",
    line: "A marketplace for interior design, shown as a cinematic landing page and portals for each side, that runs offline.",
    cover: <AllureCover />,
    span: "md:col-span-4 md:col-start-9 md:mt-40",
    ratio: "aspect-[4/3] md:aspect-[4/5]",
  },
  {
    name: "Rechitta",
    status: "CONCEPT",
    kind: "Cinematic launch site",
    line: "A film-directed site for luxury property launches in Dubai, briefing brokers in six cities at the same moment.",
    cover: <RechittaCover />,
    span: "md:col-span-5 md:col-start-2",
    ratio: "aspect-[4/3] md:aspect-[4/5]",
  },
  {
    name: "The Flightmark",
    status: "LIVE",
    kind: "Identity in 3D",
    line: "Our own mark, sculpted in code from the same path as the logo. You met it at the top of this page.",
    cover: <FlightmarkCover />,
    span: "md:col-span-5 md:col-start-8 md:mt-56",
    ratio: "aspect-[4/3]",
  },
];

/**
 * Curiosity creates what's next. Concepts, experiments and our own builds, each labelled for
 * what it is; the bird perches on whichever piece holds the screen.
 */
export function Lab() {
  const section = useRef<HTMLElement>(null);
  const covers = useRef<(HTMLDivElement | null)[]>([]);
  const active = useRef(0);
  const hovered = useRef<number | null>(null);

  // The piece nearest the middle of the screen holds the bird, unless the pointer is on another.
  useEffect(() => {
    const tick = () => {
      const mid = window.innerHeight / 2;
      let best = 0;
      let dist = Infinity;
      covers.current.forEach((c, i) => {
        if (!c) return;
        const r = c.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      active.current = best;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    return registerWaypoint({
      el,
      pose: (vw, vh) => {
        const c = covers.current[hovered.current ?? active.current]?.getBoundingClientRect();
        if (!c) return null;
        const h = vw < 768 ? 26 : 34;
        const y = Math.min(Math.max(c.top - h * 0.55, 84), vh * 0.88);
        return { x: c.right - h * 1.1, y, h, o: 1, heading: 0 };
      },
    });
  }, []);

  return (
    <section ref={section} id="lab" data-studio="editorial" className="studio-editorial relative" aria-labelledby="lab-title">
      <div className="container-studio pt-24 pb-28 md:pt-36 md:pb-44">
        <div className="grid grid-cols-12 gap-x-6">
          <h2 id="lab-title" className="type-display col-span-12 md:col-span-8" style={{ fontSize: "var(--text-display)" }}>
            Curiosity creates what&apos;s next.
          </h2>
          <p className="col-span-12 mt-8 max-w-[30rem] self-end text-ink-2 md:col-span-4 md:col-start-9 md:mt-0" style={{ fontSize: "var(--text-lead)", lineHeight: 1.45 }}>
            Concepts, experiments and things we build for ourselves, each labelled for what it is.
          </p>
        </div>

        <ul className="mt-16 grid grid-cols-12 gap-x-6 gap-y-16 md:mt-24 md:gap-y-24" role="list">
          {PROJECTS.map((p, i) => (
            <li
              key={p.name}
              className={`col-span-12 ${p.span}`}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") hovered.current = i;
              }}
              onPointerLeave={() => {
                hovered.current = null;
              }}
            >
              <article aria-labelledby={`lab-${i}`}>
                <div
                  ref={(n) => {
                    covers.current[i] = n;
                  }}
                  aria-hidden
                  className={`lab-cover overflow-hidden ${p.ratio}`}
                >
                  {p.cover}
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className={`lab-status type-meta ${p.status === "LIVE" ? "lab-status-live" : ""}`}>{p.status}</span>
                  <span className="type-meta text-muted">{p.kind}</span>
                </div>
                <h3 id={`lab-${i}`} className="type-display mt-3" style={{ fontSize: "var(--text-display-s)", lineHeight: 1.05 }}>
                  {p.name}
                </h3>
                <p className="mt-3 max-w-[34rem] text-ink-2">{p.line}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Flightmark } from "@/components/brand/Flightmark";
import { registerWaypoint } from "@/components/flight/flight";
import { pauseSmoothScroll, resumeSmoothScroll } from "@/lib/smooth-scroll";

type Status = "LIVE" | "IN DEVELOPMENT" | "EXPERIMENT" | "CONCEPT";

const WIDE_QUERY = "(min-width: 768px)";
const subscribeWide = (cb: () => void) => {
  const m = window.matchMedia(WIDE_QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** The width the panel preview renders a site at before scaling it down: the site's desktop layout. */
const DESK_W = 1440;

function FlightmarkCover() {
  return (
    <div className="grid h-full place-items-center bg-graphite p-6 text-atmosphere">
      <Flightmark variant="outline" className="h-auto w-[46%]" />
    </div>
  );
}

type Project = {
  name: string;
  status: Status;
  kind: string;
  line: string;
  /** The small picture that rides inside the moving line, and the poster shown until a site loads. */
  pill: string | null;
  /** Where the piece is live. Shown embedded, and opened by "Visit the site". */
  site?: string;
  /** For a piece with no site of its own: what the panel shows instead. */
  cover?: ReactNode;
};

const PROJECTS: Project[] = [
  {
    name: "Lajjha",
    status: "CONCEPT",
    kind: "3D storytelling store",
    line: "An unsolicited redesign of a jewellery label's store, with four real pieces modelled in 3D.",
    pill: "/lab/lajjha-poster.webp",
    site: "https://lajjah-reimagined.vercel.app/",
  },
  {
    name: "Allure Interiors",
    status: "CONCEPT",
    kind: "Investor prototype",
    line: "An interior design marketplace, shown as a cinematic landing page and offline portals.",
    pill: "/lab/allure-poster.webp",
    site: "https://allure-landing-page.vercel.app/",
  },
  {
    name: "Rechitta",
    status: "CONCEPT",
    kind: "Cinematic launch site",
    line: "A film-directed launch site for Dubai property, briefing brokers in six cities at once.",
    pill: "/lab/rechitta.webp",
    site: "https://rechitta-landing.vercel.app/",
  },
  {
    name: "The Flightmark",
    status: "LIVE",
    kind: "Identity in 3D",
    line: "Our mark, sculpted in code from the logo's own path. You met it up top.",
    pill: null,
    cover: <FlightmarkCover />,
  },
];

const pad = (n: number) => String(n + 1).padStart(2, "0");

/**
 * The live site, drawn at desktop width and scaled into the panel. It is a picture, not a place to click:
 * inert, so the page scrolls straight over it and the keyboard skips it. The poster holds the frame until
 * the site has loaded, and a hidden preview stays loaded so switching back to it is instant.
 */
function SitePreview({ p, load, shown }: { p: Project; load: boolean; shown: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => el.style.setProperty("--lab-s", String(e.contentRect.width / DESK_W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className="lab-site" hidden={!shown} inert>
      {p.pill ? (
        // eslint-disable-next-line @next/next/no-img-element -- a small pre-sized WebP from /public
        <img src={p.pill} alt="" className="lab-site-poster" decoding="async" />
      ) : null}
      {load ? (
        <iframe
          src={p.site}
          title={`Live preview of the ${p.name} site`}
          className="lab-site-frame"
          data-ready={ready || undefined}
          onLoad={() => setReady(true)}
          tabIndex={-1}
          sandbox="allow-scripts allow-same-origin"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : null}
    </div>
  );
}

/** The live site at full size in the full-screen view, ready to be browsed. */
function LiveSite({ p }: { p: Project }) {
  const [ready, setReady] = useState(false);
  return (
    <div className="lab-site lab-site-live">
      {p.pill ? (
        // eslint-disable-next-line @next/next/no-img-element -- a small pre-sized WebP from /public
        <img src={p.pill} alt="" className="lab-site-poster" decoding="async" />
      ) : null}
      <iframe
        src={p.site}
        title={`The ${p.name} site, live`}
        className="lab-site-frame"
        data-ready={ready || undefined}
        onLoad={() => setReady(true)}
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="fullscreen"
      />
    </div>
  );
}

function VisitSite({ p, className }: { p: Project; className: string }) {
  if (!p.site) return null;
  return (
    <a href={p.site} target="_blank" rel="noopener noreferrer" className={className}>
      Visit the site
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <path d="M7 17 17 7M9 7h8v8" />
      </svg>
      <span className="sr-only">: {p.name}, opens in a new tab</span>
    </a>
  );
}

// Six copies make two identical halves, so sliding the track by half its width loops without a seam,
// and one half is still wider than a large screen.
const COPIES = [0, 1, 2, 3, 4, 5];

function Line({ p }: { p: Project }) {
  return (
    <>
      {COPIES.map((c) => (
        <span key={c} className="contents">
          <span className="lab-band-name">{p.name}</span>
          <span className="lab-band-pill">
            {p.pill ? (
              // eslint-disable-next-line @next/next/no-img-element -- the same small WebP as the panel poster
              <img src={p.pill} alt="" loading="lazy" decoding="async" />
            ) : (
              <span className="grid h-full place-items-center bg-graphite text-atmosphere">
                <Flightmark variant="outline" className="h-auto w-[62%]" />
              </span>
            )}
          </span>
          <span className="lab-band-kind">{p.kind}</span>
          <svg className="lab-band-star" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19" />
          </svg>
        </span>
      ))}
    </>
  );
}

/**
 * Curiosity creates what's next. Each piece runs as a line of type; hover, focus or tap one to stop it
 * and open it in the panel below, where its live site plays. The bird perches on the line in focus.
 */
export function Lab() {
  const section = useRef<HTMLElement>(null);
  const bands = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const expandBtn = useRef<HTMLButtonElement>(null);
  const [viewing, setViewing] = useState(false);
  // Sites start loading before the section arrives. Wide screens load every site so switching is
  // instant; phones load only the ones visited, to spare data and battery.
  const [warm, setWarm] = useState(false);
  const [visited, setVisited] = useState<ReadonlySet<number>>(() => new Set([0]));
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE_QUERY).matches, () => false);

  const choose = (i: number) => {
    setActive(i);
    setVisited((v) => (v.has(i) ? v : new Set(v).add(i)));
  };
  const step = (by: number) => choose((active + by + PROJECTS.length) % PROJECTS.length);

  // The full-screen view is the browser's own modal dialog: it traps focus, closes on Escape and
  // hands focus back to the button that opened it.
  const openViewer = () => {
    const d = viewer.current;
    if (!d || d.open) return;
    setViewing(true);
    pauseSmoothScroll();
    d.showModal();
    closeBtn.current?.focus();
  };

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  // The lines only move while the section is near the screen.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.dataset.running = "";
        else delete el.dataset.running;
      },
      { rootMargin: "20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // A screen and a half before the section arrives, start loading the sites.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setWarm(true);
        io.disconnect();
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    return registerWaypoint({
      el,
      pose: (vw, vh) => {
        const b = bands.current[activeRef.current]?.getBoundingClientRect();
        if (!b) return null;
        const h = vw < 768 ? 26 : 34;
        const y = Math.min(Math.max(b.top - h * 0.55, 84), vh * 0.88);
        const x = Math.min(b.right, vw) - Math.max(vw * 0.06, 48) - h;
        return { x, y, h, o: 1, heading: 0 };
      },
    });
  }, []);

  const p = PROJECTS[active];

  return (
    <section ref={section} id="lab" data-studio="editorial" className="studio-editorial cut-in relative" aria-labelledby="lab-title">
      <div className="container-studio pt-24 md:pt-36">
        <div className="grid grid-cols-12 gap-x-6">
          <h2 id="lab-title" className="type-display col-span-12 md:col-span-8" style={{ fontSize: "var(--text-display)" }}>
            Curiosity creates what&apos;s next.
          </h2>
          <p className="col-span-12 mt-8 max-w-[30rem] self-end text-ink-2 md:col-span-4 md:col-start-9 md:mt-0" style={{ fontSize: "var(--text-lead)", lineHeight: 1.45 }}>
            Concepts and experiments, each labelled for what it is. Hover a line to stop on it.
          </p>
        </div>
      </div>

      <ul className="mt-14 border-b border-ink md:mt-20" role="list">
        {PROJECTS.map((q, i) => (
          <li key={q.name}>
            <button
              ref={(n) => {
                bands.current[i] = n;
              }}
              type="button"
              className="lab-band"
              aria-pressed={i === active}
              aria-controls="lab-now"
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") choose(i);
              }}
              onFocus={() => choose(i)}
              onClick={() => choose(i)}
            >
              <span className="lab-band-tag type-meta">
                {pad(i)} · {q.status}
              </span>
              <span className="sr-only">
                {q.name}, {q.kind}
              </span>
              <span aria-hidden className="lab-band-track" style={{ animationDirection: i % 2 ? "reverse" : "normal", ["--lab-speed" as string]: `${30 + i * 5}s` }}>
                <Line p={q} />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div id="lab-now" className="lab-now bg-night text-porcelain">
        <div className="container-studio grid grid-cols-12 gap-x-6 gap-y-8 py-12 md:py-16">
          <div className="lab-now-media col-span-12 aspect-video overflow-hidden bg-night-2 md:col-span-7">
            {PROJECTS.map((q, i) =>
              q.site ? (
                // Hidden while the full-screen view is open, so only one copy of a site runs at a time
                <SitePreview key={q.name} p={q} load={warm && (wide || visited.has(i))} shown={i === active && !viewing} />
              ) : null,
            )}
            {!p.site && !viewing ? (
              <div key={p.name} className="lab-site">
                {p.cover}
              </div>
            ) : null}
            <div className="lab-now-actions">
              <VisitSite p={p} className="lab-visit type-meta" />
              <button ref={expandBtn} type="button" className="lab-expand type-meta" onClick={openViewer} aria-haspopup="dialog">
                <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                  <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                </svg>
                Full screen<span className="sr-only">: {p.name}</span>
              </button>
            </div>
          </div>
          <div className="col-span-12 flex flex-col md:col-span-5 md:pl-6">
            <p className="type-meta text-lime">
              NOW SHOWING · {pad(active)} / {pad(PROJECTS.length - 1)}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className={`lab-status type-meta ${p.status === "LIVE" ? "lab-status-live" : ""}`}>{p.status}</span>
              <span className="type-meta text-steel">{p.kind}</span>
            </div>
            <h3 className="type-display mt-4" style={{ fontSize: "var(--text-display-s)", lineHeight: 1.05 }}>
              {p.name}
            </h3>
            <p className="mt-4 max-w-[34rem] text-steel">{p.line}</p>
            <Link href="/contact" className="type-meta mt-8 self-start text-lime underline-offset-4 hover:underline md:mt-auto">
              Want one built for you? Talk to us →
            </Link>
          </div>
        </div>
      </div>

      <dialog
        ref={viewer}
        className="lab-viewer"
        aria-labelledby="lab-viewer-title"
        onClose={() => {
          setViewing(false);
          resumeSmoothScroll();
          // Stepping through pieces changes the panel, so hand focus to its current button.
          expandBtn.current?.focus({ preventScroll: true });
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          else if (e.key === "ArrowLeft") step(-1);
        }}
      >
        <div className="lab-viewer-inner">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <p className="type-meta text-lime">
              THE LAB · {pad(active)} / {pad(PROJECTS.length - 1)}
            </p>
            <div className="flex items-center gap-2">
              <VisitSite p={p} className="lab-visit type-meta mr-2" />
              <button type="button" className="lab-viewer-btn" onClick={() => step(-1)} aria-label="Previous project">
                <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                  <path d="M15 6l-6 6 6 6" />
                </svg>
              </button>
              <button type="button" className="lab-viewer-btn" onClick={() => step(1)} aria-label="Next project">
                <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </button>
              <button ref={closeBtn} type="button" className="lab-viewer-btn" onClick={() => viewer.current?.close()} aria-label="Close full screen view">
                <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
          </div>

          <div className="lab-viewer-stage">
            <div key={p.name} className="lab-viewer-frame">
              {viewing ? p.site ? <LiveSite p={p} /> : p.cover : null}
            </div>
          </div>

          <div className="grid grid-cols-12 gap-x-6 gap-y-4">
            <div className="col-span-12 md:col-span-5">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className={`lab-status type-meta ${p.status === "LIVE" ? "lab-status-live" : ""}`}>{p.status}</span>
                <span className="type-meta text-steel">{p.kind}</span>
              </div>
              <h3 id="lab-viewer-title" className="type-display mt-3" style={{ fontSize: "var(--text-display-s)", lineHeight: 1.05 }}>
                {p.name}
              </h3>
            </div>
            <div className="col-span-12 flex flex-col gap-4 md:col-span-6 md:col-start-7 md:justify-end">
              <p className="max-w-[34rem] text-steel">{p.line}</p>
              <Link href="/contact" className="type-meta self-start text-lime underline-offset-4 hover:underline">
                Want one built for you? Talk to us →
              </Link>
            </div>
          </div>
        </div>
      </dialog>
    </section>
  );
}

"use client";

import gsap from "gsap";
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Flightmark } from "@/components/brand/Flightmark";
import { REDUCE_QUERY, registerWaypoint } from "@/components/flight/flight";
import { useNearViewport } from "@/lib/near";

type Status = "LIVE" | "IN DEVELOPMENT" | "EXPERIMENT" | "CONCEPT";

const subscribeReduce = (cb: () => void) => {
  const m = window.matchMedia(REDUCE_QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/**
 * A real screen recording of the project. It plays only while on screen, never under reduced motion
 * unless asked, and always has a visible pause control.
 */
function Clip({ src, poster, label }: { src: string; poster: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const reduce = useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE_QUERY).matches, () => true);
  const [paused, setPaused] = useState(false);
  const wantsPlay = !paused && !reduce;
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && wantsPlay) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [wantsPlay]);

  return (
    <div className="relative h-full w-full">
      <video
        ref={video}
        className="lab-media h-full w-full object-cover"
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className="lab-clip-toggle"
        aria-label={playing ? `Pause the ${label}` : `Play the ${label}`}
        onClick={() => {
          const v = video.current;
          if (!v) return;
          if (playing) {
            setPaused(true);
            v.pause();
          } else {
            setPaused(false);
            v.play().catch(() => {});
          }
        }}
      >
        {playing ? "Pause" : "Play"}
      </button>
    </div>
  );
}

function Still({ src, alt }: { src: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- a small pre-sized WebP from /public; nothing for the optimizer to do
  return <img src={src} alt={alt} loading="lazy" decoding="async" className="lab-media h-full w-full object-cover" />;
}

function FlightmarkCover() {
  return (
    <div className="grid h-full place-items-center bg-graphite p-6 text-atmosphere">
      <Flightmark variant="outline" className="h-auto w-[46%]" />
    </div>
  );
}

const PROJECTS: { name: string; status: Status; kind: string; line: string; cover: ReactNode; span: string; ratio: string }[] = [
  {
    name: "Lajjha",
    status: "CONCEPT",
    kind: "3D storytelling store",
    line: "An unsolicited redesign of a jewellery label's store, with four real pieces modelled in 3D.",
    cover: <Clip src="/lab/lajjha.mp4" poster="/lab/lajjha-poster.webp" label="screen recording of the Lajjha concept store" />,
    span: "md:col-span-7",
    ratio: "aspect-video",
  },
  {
    name: "Allure Interiors",
    status: "CONCEPT",
    kind: "Investor prototype",
    line: "An interior design marketplace, shown as a cinematic landing page and offline portals.",
    cover: <Clip src="/lab/allure.mp4" poster="/lab/allure-poster.webp" label="screen recording of the Allure Interiors prototype" />,
    span: "md:col-span-4 md:col-start-9 md:mt-40",
    ratio: "aspect-[16/10]",
  },
  {
    name: "Rechitta",
    status: "CONCEPT",
    kind: "Cinematic launch site",
    line: "A film-directed launch site for Dubai property, briefing brokers in six cities at once.",
    cover: <Still src="/lab/rechitta.webp" alt="The Rechitta site: Dubai's skyline at dawn with the glowing orb that guides visitors" />,
    span: "md:col-span-6 md:col-start-2",
    ratio: "aspect-video",
  },
  {
    name: "The Flightmark",
    status: "LIVE",
    kind: "Identity in 3D",
    line: "Our mark, sculpted in code from the logo's own path. You met it up top.",
    cover: <FlightmarkCover />,
    span: "md:col-span-4 md:col-start-9 md:mt-48",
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
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const active = useRef(0);
  const hovered = useRef<number | null>(null);
  const near = useNearViewport(section);

  // The piece nearest the middle of the screen holds the bird, unless the pointer is on another.
  // On wide screens the right-hand column drifts a little faster than the left: two layers of depth.
  useEffect(() => {
    const reduce = window.matchMedia(REDUCE_QUERY);
    const tick = () => {
      if (!near.current) return;
      const mid = window.innerHeight / 2;
      const layered = window.innerWidth >= 768 && !reduce.matches;
      // Reads first: the cards' layout boxes (the li, which carries no transform of its own content).
      const boxes = items.current.map((li) => li?.getBoundingClientRect() ?? null);
      let best = 0;
      let dist = Infinity;
      boxes.forEach((r, i) => {
        if (!r) return;
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      active.current = best;
      // Then writes.
      items.current.forEach((li, i) => {
        const r = boxes[i];
        if (!li || !r) return;
        const off = layered && i % 2 ? (r.top + r.height / 2 - mid) * -0.08 : 0;
        li.style.translate = off ? `0 ${off.toFixed(1)}px` : "";
      });
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [near]);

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
    <section ref={section} id="lab" data-studio="editorial" className="studio-editorial cut-in relative" aria-labelledby="lab-title">
      <div className="container-studio pt-24 pb-28 md:pt-36 md:pb-60">
        <div className="grid grid-cols-12 gap-x-6">
          <h2 id="lab-title" className="type-display col-span-12 md:col-span-8" style={{ fontSize: "var(--text-display)" }}>
            Curiosity creates what&apos;s next.
          </h2>
          <p className="col-span-12 mt-8 max-w-[30rem] self-end text-ink-2 md:col-span-4 md:col-start-9 md:mt-0" style={{ fontSize: "var(--text-lead)", lineHeight: 1.45 }}>
            Concepts and experiments, each labelled for what it is.
          </p>
        </div>

        <ul className="mt-16 grid grid-cols-12 gap-x-6 gap-y-16 md:mt-24 md:gap-y-24" role="list">
          {PROJECTS.map((p, i) => (
            <li
              key={p.name}
              ref={(n) => {
                items.current[i] = n;
              }}
              className={`col-span-12 ${p.span}`}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") hovered.current = i;
              }}
              onPointerMove={(e) => {
                // A gentle tilt toward the pointer; the footage and the frame behind move at other depths.
                if (e.pointerType !== "mouse") return;
                const card = covers.current[i];
                if (!card) return;
                const r = card.getBoundingClientRect();
                const x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
                const y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
                const art = card.parentElement!;
                art.style.setProperty("--rx", `${(-y * 3.5).toFixed(2)}deg`);
                art.style.setProperty("--ry", `${(x * 5).toFixed(2)}deg`);
                art.style.setProperty("--px", `${(-x * 10).toFixed(1)}px`);
                art.style.setProperty("--py", `${(-y * 8).toFixed(1)}px`);
              }}
              onPointerLeave={() => {
                hovered.current = null;
                const art = covers.current[i]?.parentElement;
                if (art) for (const v of ["--rx", "--ry", "--px", "--py"]) art.style.removeProperty(v);
              }}
            >
              <article aria-labelledby={`lab-${i}`} className="lab-card">
                {/* A hairline frame a layer behind the piece */}
                <span aria-hidden className={`lab-frame ${p.ratio}`} />
                <div
                  ref={(n) => {
                    covers.current[i] = n;
                  }}
                  className={`lab-cover overflow-hidden bg-night ${p.ratio}`}
                >
                  <div className="lab-depth h-full w-full">{p.cover}</div>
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

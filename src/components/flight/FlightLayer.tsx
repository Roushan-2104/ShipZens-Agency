"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { Flightmark } from "@/components/brand/Flightmark";
import { FLIGHTMARK } from "@/components/brand/geometry";
import { REDUCE_QUERY, activePose } from "./flight";

const ASPECT = FLIGHTMARK.width / FLIGHTMARK.height;

/** Shortest signed turn from a to b, in degrees. */
const turn = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180;

/**
 * The single SVG bird, carried through the page. It glides toward whichever pose the
 * active section asks for and turns to face the way it is flying, like a swift seen from below.
 */
export function FlightLayer() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const reduce = window.matchMedia(REDUCE_QUERY);
    const s = { x: 0, y: 0, h: 44, o: 0, rot: 0, placed: false };

    const tick = () => {
      const pose = activePose(window.innerWidth, window.innerHeight);
      const dr = gsap.ticker.deltaRatio(60);
      const ease = (k: number) => 1 - Math.pow(1 - k, dr);

      if (!pose) {
        s.o += (0 - s.o) * ease(0.2);
      } else {
        const snap = reduce.matches || pose.snap || !s.placed;
        const k = snap ? 1 : ease(pose.tight ? 0.22 : 0.085);
        const vx = (pose.x - s.x) * k;
        const vy = (pose.y - s.y) * k;
        s.x += vx;
        s.y += vy;
        s.h += (pose.h - s.h) * k;
        s.o += (pose.o - s.o) * (snap ? 1 : ease(0.2));
        s.placed = true;
        // Face the direction of travel while moving; settle to the section's heading at rest.
        const moving = !snap && Math.hypot(vx, vy) > 0.8 * dr;
        const want = moving ? (Math.atan2(vy, vx) * 180) / Math.PI : (pose.heading ?? 0);
        s.rot += turn(s.rot, want) * (reduce.matches ? 1 : ease(moving ? 0.16 : 0.1));
      }

      const w = s.h * ASPECT;
      node.style.width = `${w}px`;
      node.style.height = `${s.h}px`;
      node.style.opacity = s.o.toFixed(3);
      node.style.transform = `translate3d(${s.x - w / 2}px, ${s.y - s.h / 2}px, 0) rotate(${s.rot}deg)`;
    };

    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  return (
    <div
      ref={el}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0"
      // Difference blend: porcelain over night, ink over porcelain, from one element.
      style={{ zIndex: "var(--z-flight)", opacity: 0, color: "var(--color-porcelain)", mixBlendMode: "difference", willChange: "transform" }}
    >
      <Flightmark className="block h-full w-full" />
    </div>
  );
}

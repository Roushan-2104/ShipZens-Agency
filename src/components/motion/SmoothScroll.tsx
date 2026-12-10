"use client";

import gsap from "gsap";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { setSmoothScroll } from "@/lib/smooth-scroll";

/**
 * Smooths wheel scrolling across the site. Lenis moves the real window scroll, so everything that reads
 * scroll position keeps working; it runs on GSAP's ticker so the bird and parallax move in step with it.
 * Touch keeps native scrolling, and Lenis stands aside when reduced motion is on.
 */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ anchors: true, lerp: 0.1 });
    setSmoothScroll(lenis);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      setSmoothScroll(null);
      lenis.destroy();
    };
  }, []);

  return null;
}

/**
 * The persistent bird. One SVG Flightmark lives in a fixed layer above the page; each section
 * registers a waypoint that says where the bird should be while that section holds the screen.
 */

/** Where the bird should be, in viewport pixels. `h` is the mark's height. */
export type Pose = {
  x: number;
  y: number;
  h: number;
  /** 0 to 1. */
  o: number;
  /** Degrees; 0 is the Flightmark as drawn. Used once the bird stops moving. */
  heading?: number;
  /** Jump straight to the pose (the hero handoff, where the 3D bird already did the flying). */
  snap?: boolean;
  /** Follow closely, as when the bird draws a line. */
  tight?: boolean;
};

export type Waypoint = {
  el: HTMLElement;
  pose: (vw: number, vh: number) => Pose | null;
};

/** The section crossing this line (a fraction of the viewport height) holds the bird. */
export const ACTIVE_LINE = 0.6;

const waypoints = new Set<Waypoint>();

export function registerWaypoint(w: Waypoint) {
  waypoints.add(w);
  return () => {
    waypoints.delete(w);
  };
}

export function activePose(vw: number, vh: number): Pose | null {
  const line = vh * ACTIVE_LINE;
  for (const w of waypoints) {
    const r = w.el.getBoundingClientRect();
    if (r.top <= line && r.bottom > line) return w.pose(vw, vh);
  }
  return null;
}

/* ---- The hero handoff: where the 3D bird becomes the SVG bird ---- */

/** Fraction of the hero's height scrolled when the handoff completes. */
export const HANDOFF_END = 0.32;

/** The handoff point, in viewport pixels, and the SVG bird's height there. */
export function handoffPoint(vw: number, vh: number) {
  const gutter = Math.min(64, Math.max(20, vw * 0.04));
  return vw < 768
    ? { x: vw - gutter - 22, y: vh * 0.2, h: 32 }
    : { x: vw - gutter - 56, y: vh * 0.34, h: 44 };
}

/* ---- Small maths ---- */

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function smoothstep(a: number, b: number, v: number) {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

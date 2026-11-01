import type { SVGProps } from "react";
import { FLIGHTMARK, LOCKUP, WORDMARK } from "./geometry";

type LogoProps = Omit<SVGProps<SVGSVGElement>, "viewBox"> & {
  /** "horizontal" for the navbar, "stacked" for the footer and social, "wordmark" for tight spaces. */
  layout?: "horizontal" | "stacked" | "wordmark";
  title?: string;
};

const MARK_SCALE_H = LOCKUP.markHeight / FLIGHTMARK.height;
const MARK_W_H = FLIGHTMARK.width * MARK_SCALE_H;

const STACK_MARK_H = LOCKUP.capHeight * 3.2;
const STACK_SCALE = STACK_MARK_H / FLIGHTMARK.height;
const STACK_MARK_W = FLIGHTMARK.width * STACK_SCALE;
const STACK_GAP = LOCKUP.capHeight * 0.9;
const STACK_W = Math.max(STACK_MARK_W, WORDMARK.width);

/** The Shipzens logo: Flightmark beside (or above) the SHIPZENS wordmark. Colour follows currentColor. */
export function Logo({ layout = "horizontal", title = "Shipzens", ...props }: LogoProps) {
  if (layout === "wordmark") {
    return (
      <svg viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`} role="img" focusable="false" {...props}>
        <title>{title}</title>
        <path d={WORDMARK.d} fill="currentColor" />
      </svg>
    );
  }

  if (layout === "stacked") {
    const h = STACK_MARK_H + STACK_GAP + WORDMARK.height;
    return (
      <svg viewBox={`0 0 ${STACK_W} ${h}`} role="img" focusable="false" {...props}>
        <title>{title}</title>
        <g fill="currentColor">
          <path
            d={FLIGHTMARK.d}
            transform={`translate(${(STACK_W - STACK_MARK_W) / 2} 0) scale(${STACK_SCALE})`}
          />
          <path
            d={WORDMARK.d}
            transform={`translate(${(STACK_W - WORDMARK.width) / 2} ${STACK_MARK_H + STACK_GAP})`}
          />
        </g>
      </svg>
    );
  }

  const w = MARK_W_H + LOCKUP.gap + WORDMARK.width;
  const h = LOCKUP.markHeight;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" focusable="false" {...props}>
      <title>{title}</title>
      <g fill="currentColor">
        <path d={FLIGHTMARK.d} transform={`scale(${MARK_SCALE_H})`} />
        <path d={WORDMARK.d} transform={`translate(${MARK_W_H + LOCKUP.gap} ${(h - WORDMARK.height) / 2})`} />
      </g>
    </svg>
  );
}

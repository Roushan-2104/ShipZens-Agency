import type { SVGProps } from "react";
import { FLIGHTMARK } from "./geometry";

type FlightmarkProps = Omit<SVGProps<SVGSVGElement>, "viewBox"> & {
  /** "solid" is the main identity; "outline" is the flight outline for small icons and motion. */
  variant?: "solid" | "outline";
  /** Accessible name. Leave empty when the mark sits next to visible text. */
  title?: string;
};

/** The Shipzens Flightmark: an abstract swift, wings as one crescent, body cut through it. */
export function Flightmark({ variant = "solid", title, ...props }: FlightmarkProps) {
  const pad = variant === "outline" ? 2 : 0;
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${FLIGHTMARK.width + pad * 2} ${FLIGHTMARK.height + pad * 2}`}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {variant === "outline" ? (
        <path
          d={FLIGHTMARK.d}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ) : (
        <path d={FLIGHTMARK.d} fill="currentColor" />
      )}
    </svg>
  );
}

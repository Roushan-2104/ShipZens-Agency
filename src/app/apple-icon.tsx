import { ImageResponse } from "next/og";
import { FLIGHTMARK } from "@/components/brand/geometry";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// The image renderer cannot read CSS variables: night and porcelain, restated as hex.
const NIGHT = "#111318";
const PORCELAIN = "#f4f2ec";

/** The home-screen icon: the Flightmark on night. */
export default function AppleIcon() {
  const h = 104;
  const w = (FLIGHTMARK.width / FLIGHTMARK.height) * h;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: NIGHT }}>
        <svg aria-hidden="true" width={w} height={h} viewBox={`0 0 ${FLIGHTMARK.width} ${FLIGHTMARK.height}`}>
          <path d={FLIGHTMARK.d} fill={PORCELAIN} />
        </svg>
      </div>
    ),
    size,
  );
}

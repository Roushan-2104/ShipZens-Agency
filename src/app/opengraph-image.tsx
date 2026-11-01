import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { FLIGHTMARK, WORDMARK } from "@/components/brand/geometry";

export const alt = "Shipzens: we make ambitious ideas move. Websites, products and AI systems, designed and built to ship.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The image renderer cannot read CSS variables, so the brand tokens are restated here as hex.
const NIGHT = "#111318";
const PORCELAIN = "#f4f2ec";
const STEEL = "#a8adb5";
const LIME = "#c7f36b";

/** The share card: the lockup, the headline and the flight line, on night. */
export default async function Image() {
  const archivo = await readFile(join(process.cwd(), "design/logo-build/archivo-expanded-500.woff"));
  const markH = 64;
  const markW = (FLIGHTMARK.width / FLIGHTMARK.height) * markH;
  const wordH = 30;
  const wordW = (WORDMARK.width / WORDMARK.height) * wordH;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: NIGHT, padding: 72, position: "relative" }}>
        <svg aria-hidden="true" width={1200} height={630} viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M 905 640 C 925 480, 990 340, 1130 240" fill="none" stroke={LIME} strokeWidth={3} strokeLinecap="round" />
        </svg>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <svg aria-hidden="true" width={markW} height={markH} viewBox={`0 0 ${FLIGHTMARK.width} ${FLIGHTMARK.height}`}>
            <path d={FLIGHTMARK.d} fill={PORCELAIN} />
          </svg>
          <svg aria-hidden="true" width={wordW} height={wordH} viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`}>
            <path d={WORDMARK.d} fill={PORCELAIN} />
          </svg>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Archivo", fontSize: 76, lineHeight: 1.02, letterSpacing: -2, color: PORCELAIN, maxWidth: 820 }}>
            We make ambitious ideas move.
          </div>
          <div style={{ fontFamily: "Archivo", fontSize: 26, marginTop: 28, color: STEEL }}>Websites, products and AI systems, built to ship.</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo", data: archivo, style: "normal", weight: 500 }] },
  );
}

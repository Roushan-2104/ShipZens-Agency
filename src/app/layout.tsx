import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { ConsentBanner } from "@/components/consent/ConsentBanner";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import "./globals.css";

// One family, width carries the hierarchy: expanded for display, normal for body.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

// Metadata only: year, status, stack, time.
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://shipzens.com"),
  title: {
    default: "Shipzens: Ideas in motion. Built to ship.",
    template: "%s | Shipzens",
  },
  description:
    "Shipzens is an independent digital studio. We design websites, build products and engineer AI systems that move businesses forward.",
  applicationName: "Shipzens",
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "Shipzens",
    type: "website",
    locale: "en",
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#111318",
  colorScheme: "dark light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${plexMono.variable}`}>
      <body>
        <SmoothScroll />
        {children}
        <ConsentBanner />
      </body>
    </html>
  );
}

# Design: Shipzens

The locked system. Every page reads this first and pages share it. Change it on purpose; this file is the rule.
Source brief: "SHIPZENS — Finalized Website & Creative Direction v1.0". Tagline: Ideas in Motion. Built to Ship.

## System
- Theme: custom · idea: "a swift in flight carries every idea from first spark to something real"
- Two environments, one system: **Flight Studio** (dark, cinematic: hero, AI systems, transitions, CTAs) and **Editorial Studio** (porcelain, architectural: work, capabilities, process, about, voices). The cut between them is part of the experience.
- Signature: the Flightmark. One bird, one persistent layer, carried through the page by scroll; 3D sculpture in the hero, SVG silhouette everywhere else, built from the same geometry (`src/components/brand/geometry.ts`).
- Posture: Restrained. Lime is a signal (flight trail, focus, one live state), never a fill or a button colour.

## Tokens
`src/app/globals.css` is the source of truth. The roles:
```css
/* Editorial Studio (light) */
--color-paper: oklch(96.1% 0.008 91.5);   /* Warm Porcelain #F4F2EC */
--color-paper-2: oklch(93% 0.010 88);     --color-paper-3: oklch(89.5% 0.011 86);
--color-ink: oklch(18.7% 0.011 268.1);    /* Midnight Ink #111318 */
--color-ink-2: oklch(38% 0.014 262);      --color-muted: oklch(50% 0.012 262);
--color-rule: oklch(18.7% 0.011 268.1 / 0.12);
/* Flight Studio (dark) */
--color-night: oklch(18.7% 0.011 268.1);  --color-night-2: oklch(23.5% 0.014 266);
--color-graphite: oklch(29.7% 0.016 264.3); /* #292D35 */
--color-steel: oklch(74.6% 0.013 259.8);  /* Satin Steel #A8ADB5, secondary text on dark */
--color-atmosphere: oklch(81.4% 0.058 254.2); /* Atmosphere Blue #A9C5E8, light and air only */
/* Signal */
--color-lime: oklch(90.6% 0.170 124.7);   /* Flight Lime #C7F36B, on dark only */
--color-lime-ink: oklch(46% 0.13 128);    /* lime as ink on porcelain */
--font-display: "Archivo" (wdth 112 to 125); --font-body: "Archivo" (wdth 100); --font-mono: "IBM Plex Mono";
```
- Faces: one family, Archivo variable, width carries the hierarchy: expanded display, normal-width body. The wordmark is Archivo Expanded Medium in outlines. IBM Plex Mono only for real metadata (year, status, stack, time). Weights 400 and 500 only.
- Replaced from the brief: Space Grotesk and Inter (both read as model defaults), Instrument Serif (saturated; an editorial serif returns only for long-form quotes, as Newsreader, whole lines, never one word).
- Spacing: 2 · 4 · 8 · 12 · 16 · 24 · 40 · 64 · 96 · 144 · 200. Container 1440 max, gutters grow past it.
- Radius: 2px controls, 0 for media and sections. Rounded cards are the exception.

## Controls
- Primary on dark: porcelain fill, ink text, 48px tall, radius 2. Primary on porcelain: ink fill, porcelain text.
- Secondary: 1px hairline in the current ink at 28%, same height and radius.
- Focus: 2px lime ring on dark, lime-ink on porcelain, offset 3px, instant.

## Motion
- Character: cinematic in the Flight Studio, calm in the Editorial Studio.
- Easing `cubic-bezier(0.22, 1, 0.36, 1)` for arrivals; 120 / 220 / 420ms; the hero entrance runs about 6s but never blocks content.
- GSAP drives choreography (ScrollTrigger, MotionPath); one persistent bird layer, no per-section birds.
- Under `prefers-reduced-motion: reduce` every sequence shows its end state at once and the 3D renders one still frame.
- The 3D bird stays on phones, by choice (1 Nov 2026), even though it costs the homepage about 1.5s of main-thread time in Lighthouse's simulated mobile run (score 67 with it, 93 without). It mounts after load when the browser is idle, the still Flightmark holds the stage until then, and low-memory, low-core and Save-Data devices get the still mark only.

## Waivers from Hallmark defaults (recorded, on purpose)
- 3D camera parallax in the hero and scroll-linked bird flight: the brief makes the moving bird the identity; both stop under reduced motion and on low-power devices.
- Expanded, near-black-and-lime palette is near the catalog theme Vantage; kept distinct by porcelain editorial sections, no lime controls, and the satin-steel sculpture.
- Section count and words follow the brief's ten-section narrative; each section still holds about 80 words a screen.

## Content rules
- Never invent a client, logo, testimonial, metric or outcome. Trust, Selected Work and Client Voices stay hidden until real material exists.
- Lab may show concept projects, always labelled LIVE, IN DEVELOPMENT, EXPERIMENT or CONCEPT.
- The automation demos come from third-party templates (Astrawave), not our own builds. Present them as systems we set up for a client, shown with sample data; never say we made them or ran them for a client.
- No prices. Inquiry budgets start at $500, USD by default.

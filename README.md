# Shipzens

**Ideas in motion. Built to ship.**

The website of Shipzens, an independent digital studio: websites, products and AI systems, designed and built to ship. One sculpted bird, the Flightmark, flies through the whole page.

> This README grows with the project. When something changes how the site is built, run or deployed, update it in the same commit.

## Stack

- [Next.js](https://nextjs.org) 16 (App Router, Cache Components) and React 19
- Tailwind CSS 4, with the design tokens in `src/app/globals.css`
- Three.js with React Three Fiber for the 3D bird and the systems scene
- GSAP for motion
- Resend (inquiry email), Cal.com (booking), PostHog (analytics, only with consent)

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local   # fill in what you use; every key is optional in development
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

## Environment variables

All are documented in [`.env.example`](.env.example). Never commit real values.

| Variable | Used for | Without it |
| --- | --- | --- |
| `RESEND_API_KEY`, `INQUIRY_TO`, `INQUIRY_FROM` | Sending project inquiries to the studio inbox | Development logs inquiries; production says the form isn't connected |
| `NEXT_PUBLIC_CAL_USERNAME` | Embedding Cal.com booking | The page shows a "booking is being set up" note |
| `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST` | Analytics, after cookie consent | No analytics, no cookie banner |

## Project structure

```
src/
  app/                  routes: home, contact, privacy, terms, metadata files
  components/
    brand/              Flightmark, logo and generated geometry
    flight/             the persistent bird layer and its waypoints
    hero/               hero section and the 3D bird scene
    sections/           homepage sections, the systems scene and its data
    three/              shared 3D geometry (the sculpted Flightmark)
    contact/, legal/, nav/, consent/
  lib/                  analytics, WebGL check, viewport helpers
design/logo-build/      the script that generates the logo SVGs and geometry
public/                 brand files and Lab media
DESIGN.md               the design system: tokens, type, motion, content rules
```

## Design system

[`DESIGN.md`](DESIGN.md) is the rule for every page: two studios (Flight, dark; Editorial, porcelain), one bird, lime only as a signal. Read it before adding a section.

Content rules worth repeating here: never invent clients, testimonials or results; Lab work is labelled LIVE, IN DEVELOPMENT, EXPERIMENT or CONCEPT; no prices on the site.

## Regenerating the logo

The Flightmark and wordmark are generated from code, not drawn by hand:

```bash
node design/logo-build/generate.cjs design/logo-build/archivo-expanded-500.woff
```

It writes `public/brand/*.svg`, `src/app/icon.svg` and `src/components/brand/geometry.ts`. It needs `paper` and `opentype.js` available to Node.

## Quality checks

Before merging: `npm run lint`, `npx tsc --noEmit` and `npm run build` pass; the page is checked on desktop, on a phone width and with reduced motion on.

## Status

| Area | State |
| --- | --- |
| Homepage, contact, privacy, terms | Built |
| Inquiry email, booking, analytics | Waiting for account keys |
| Privacy policy and terms | Drafts, to be reviewed before launch |
| Hosting and domain | Not set up yet |
| Work page and case studies | Hidden until there is real client work |

## License

Copyright Shipzens. All rights reserved. The code, design and brand in this repository may not be reused without permission.

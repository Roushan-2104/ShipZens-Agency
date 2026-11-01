/*
 * Shipzens logo kit generator.
 * Builds the Flightmark (Crescent) as one flattened path, outlines the SHIPZENS
 * wordmark in Archivo Expanded Medium, and writes every logo file the site uses.
 *
 * Usage (from this folder):
 *   npm i paper@0.12.18 opentype.js@1.3.4
 *   node generate.cjs <path-to-archivo-expanded-500.woff>
 */
const fs = require('fs');
const path = require('path');
const paper = require('paper');
const opentype = require('opentype.js');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'public', 'brand');
const FONT = process.argv[2] || path.join(__dirname, 'archivo-expanded-500.woff');

const C = {
  ink: '#111318',
  porcelain: '#F4F2EC',
  lime: '#C7F36B',
};

paper.setup(new paper.Size(200, 200));

// ---- 1. The Flightmark --------------------------------------------------
// Master geometry, drawn flying right in a 100 x 100 box, then banked -14 degrees.
const CRESCENT =
  'M20 7 C46 17 65 33 67 50 C65 67 46 83 20 93 C39 78 52 64 54 50 C52 36 39 22 20 7 Z';
const BODY =
  'M91 50 C89 47.9 85 46.8 79 46.7 C67 46.7 55 47.5 47 48.3 L25 42 L37 50 L25 58 ' +
  'L47 51.7 C55 52.5 67 53.3 79 53.3 C85 53.2 89 52.1 91 50 Z';
const GAP = 2.5; // the cut between body and wings, in master units
const BANK = -14;

function compound(d) {
  return new paper.CompoundPath(d);
}

// Offset the body outward by GAP: union of the body moved around a circle.
function expanded(d, r, steps = 48) {
  let acc = compound(d);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const p = compound(d);
    p.translate(new paper.Point(Math.cos(a) * r, Math.sin(a) * r));
    const next = acc.unite(p);
    acc.remove();
    p.remove();
    acc = next;
  }
  return acc;
}

const wings = compound(CRESCENT);
const cutter = expanded(BODY, GAP);
const cutWings = wings.subtract(cutter);
const body = compound(BODY);
// Un-banked pieces for the 3D sculpture: same silhouette, wings and body kept apart
// so each can take its own thickness. Master space, centred on (50, 50).
const WINGS_3D = round(cutWings.pathData);
const BODY_3D = round(body.pathData);
let mark = cutWings.unite(body);
mark.rotate(BANK, new paper.Point(50, 50));

// Normalise: move to the origin and scale so the mark is exactly 100 units tall.
const b = mark.bounds;
mark.translate(new paper.Point(-b.x, -b.y));
mark.scale(100 / b.height, new paper.Point(0, 0));
const MARK_W = +(mark.bounds.width).toFixed(2);
const MARK_H = 100;
const MARK_D = round(mark.pathData);

function round(d) {
  return d.replace(/-?\d+\.\d+/g, (n) => (+n).toFixed(2).replace(/\.?0+$/, ''));
}

// ---- 2. The wordmark ----------------------------------------------------
const font = opentype.loadSync(FONT);
const TEXT = 'SHIPZENS';
const SIZE = 1000; // font units at 1000 upm
const TRACK = 140; // 0.14em
const CAP = 687; // Archivo Expanded Medium cap height

function wordmarkPath() {
  let x = 0;
  const parts = [];
  const glyphs = font.stringToGlyphs(TEXT);
  glyphs.forEach((g, i) => {
    parts.push(g.getPath(x, CAP, SIZE).toPathData(2)); // baseline at y = CAP, so caps sit on y = 0
    x += g.advanceWidth;
    if (i < glyphs.length - 1) x += font.getKerningValue(g, glyphs[i + 1]) + TRACK;
  });
  const d = parts.join(' ');
  const p = compound(d);
  const bb = p.bounds;
  p.translate(new paper.Point(-bb.x, -bb.y));
  return { d: round(p.pathData), w: +bb.width.toFixed(2), h: +bb.height.toFixed(2) };
}
const WORD = wordmarkPath();

// ---- 3. Lockups ---------------------------------------------------------
// Horizontal: the mark is 2x the cap height, centred on the caps, 0.75 cap away.
function horizontal() {
  const mh = CAP * 2;
  const s = mh / MARK_H;
  const mw = MARK_W * s;
  const gap = CAP * 0.75;
  const W = mw + gap + WORD.w;
  const H = mh;
  const wy = (H - WORD.h) / 2;
  return {
    W: +W.toFixed(1),
    H: +H.toFixed(1),
    body: `<path d="${MARK_D}" transform="scale(${s.toFixed(4)})"/><path d="${WORD.d}" transform="translate(${(mw + gap).toFixed(1)} ${wy.toFixed(1)})"/>`,
  };
}
// Stacked: mark above the wordmark, centred.
function stacked() {
  const mh = CAP * 3.2;
  const s = mh / MARK_H;
  const mw = MARK_W * s;
  const gap = CAP * 0.9;
  const W = Math.max(mw, WORD.w);
  const H = mh + gap + WORD.h;
  return {
    W: +W.toFixed(1),
    H: +H.toFixed(1),
    body: `<path d="${MARK_D}" transform="translate(${((W - mw) / 2).toFixed(1)} 0) scale(${s.toFixed(4)})"/><path d="${WORD.d}" transform="translate(${((W - WORD.w) / 2).toFixed(1)} ${(mh + gap).toFixed(1)})"/>`,
  };
}

// ---- 4. Write files -----------------------------------------------------
fs.mkdirSync(OUT, { recursive: true });
const svg = (w, h, inner, title, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}"${extra}><title>${title}</title>${inner}</svg>\n`;
const write = (name, content) => {
  fs.writeFileSync(path.join(OUT, name), content);
  console.log('wrote', name);
};

const markIn = (fill) => `<path fill="${fill}" d="${MARK_D}"/>`;
write('flightmark-ink.svg', svg(MARK_W, MARK_H, markIn(C.ink), 'Shipzens'));
write('flightmark-porcelain.svg', svg(MARK_W, MARK_H, markIn(C.porcelain), 'Shipzens'));
write('flightmark-lime.svg', svg(MARK_W, MARK_H, markIn(C.lime), 'Shipzens'));
// Flight outline: the same silhouette as a line, for small icons, transitions and motion.
write(
  'flightmark-outline.svg',
  svg(MARK_W + 4, MARK_H + 4, `<path fill="none" stroke="${C.ink}" stroke-width="1.6" stroke-linejoin="round" transform="translate(2 2)" d="${MARK_D}"/>`, 'Shipzens'),
);

const wordIn = (fill) => `<path fill="${fill}" d="${WORD.d}"/>`;
write('wordmark-ink.svg', svg(WORD.w, WORD.h, wordIn(C.ink), 'Shipzens'));
write('wordmark-porcelain.svg', svg(WORD.w, WORD.h, wordIn(C.porcelain), 'Shipzens'));

const hz = horizontal();
write('logo-horizontal-ink.svg', svg(hz.W, hz.H, `<g fill="${C.ink}">${hz.body}</g>`, 'Shipzens'));
write('logo-horizontal-porcelain.svg', svg(hz.W, hz.H, `<g fill="${C.porcelain}">${hz.body}</g>`, 'Shipzens'));
const st = stacked();
write('logo-stacked-ink.svg', svg(st.W, st.H, `<g fill="${C.ink}">${st.body}</g>`, 'Shipzens'));
write('logo-stacked-porcelain.svg', svg(st.W, st.H, `<g fill="${C.porcelain}">${st.body}</g>`, 'Shipzens'));

// Social avatar: the bird alone on Midnight Ink, centred with breathing room.
function square(size, bg, fg, pad = 0.24, radius = 0) {
  const inner = size * (1 - pad * 2);
  const s = inner / Math.max(MARK_W, MARK_H);
  const mw = MARK_W * s;
  const mh = MARK_H * s;
  const rect = `<rect width="${size}" height="${size}" rx="${radius}" fill="${bg}"/>`;
  return svg(size, size, `${rect}<path fill="${fg}" transform="translate(${((size - mw) / 2).toFixed(2)} ${((size - mh) / 2).toFixed(2)}) scale(${s.toFixed(4)})" d="${MARK_D}"/>`, 'Shipzens');
}
write('avatar-ink.svg', square(512, C.ink, C.porcelain));
write('avatar-porcelain.svg', square(512, C.porcelain, C.ink));

// Favicon: the bird alone, ink on light browser chrome and porcelain on dark.
const fs_ = 64 / Math.max(MARK_W, MARK_H);
const fav = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><style>path{fill:${C.ink}}@media (prefers-color-scheme:dark){path{fill:${C.porcelain}}}</style><path transform="translate(${((64 - MARK_W * fs_) / 2).toFixed(2)} ${((64 - MARK_H * fs_) / 2).toFixed(2)}) scale(${fs_.toFixed(4)})" d="${MARK_D}"/></svg>\n`;
fs.writeFileSync(path.join(ROOT, 'src', 'app', 'icon.svg'), fav);
console.log('wrote src/app/icon.svg');

// Shared geometry for the React components.
const ts = `// Generated by design/logo-build/generate.cjs. Do not edit by hand.
export const FLIGHTMARK = { width: ${MARK_W}, height: ${MARK_H}, d: "${MARK_D}" } as const;
export const WORDMARK = { width: ${WORD.w}, height: ${WORD.h}, d: "${WORD.d}" } as const;
export const LOCKUP = { capHeight: ${CAP}, markHeight: ${CAP * 2}, gap: ${CAP * 0.75} } as const;
/** Un-banked master pieces for the 3D bird, flying +x, centred on (50, 50) in a 100 box. */
export const FLIGHTMARK_3D = { wings: "${WINGS_3D}", body: "${BODY_3D}", bank: ${BANK} } as const;
`;
fs.mkdirSync(path.join(ROOT, 'src', 'components', 'brand'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'src', 'components', 'brand', 'geometry.ts'), ts);
console.log('wrote src/components/brand/geometry.ts');
console.log({ MARK_W, MARK_H, WORD_W: WORD.w, WORD_H: WORD.h, hz: [hz.W, hz.H], st: [st.W, st.H] });

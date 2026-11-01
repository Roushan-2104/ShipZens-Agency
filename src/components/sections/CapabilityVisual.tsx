"use client";

import { useEffect, useRef } from "react";
import { canRender3D } from "@/lib/webgl";

export type VisualKind = "brand" | "web" | "product" | "ai";

/*
 * One small live shader per capability, in the spirit of print and engineering drawings:
 * brand is a two-plate Riso halftone, web is a modular grid that reflows, product is a wireframe
 * on a lattice floor, AI is a node field with signals running between nodes. Raw WebGL, no library.
 * `u_a` is how awake the visual is: about 0.35 at rest, 1 for the active capability.
 */

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const HEAD = `
precision mediump float;
uniform vec2 u_r; uniform float u_t; uniform float u_a;
uniform vec3 u_paper; uniform vec3 u_ink; uniform vec3 u_accent;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float seg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h); }
`;

const FRAG: Record<VisualKind, string> = {
  // Two misregistered halftone plates printing the Flightmark's crescent.
  brand: `${HEAD}
float shape(vec2 q){ float c1 = length(q) - .38; float c2 = length(q - vec2(.15, .02)) - .33; return max(c1, -c2); }
void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * u_r) / u_r.y;
  vec3 col = u_paper;
  for (int k = 0; k < 2; k++) {
    float pk = float(k);
    float ang = mix(.26, .78, pk);
    vec2 off = pk * (vec2(.006, -.004) + vec2(sin(u_t * .7), cos(u_t * .9)) * .005 * u_a);
    vec2 g = rot(ang) * (uv + off) * 52.;
    vec2 id = floor(g); vec2 f = fract(g) - .5;
    vec2 c = rot(-ang) * ((id + .5) / 52.) - off;
    float d = shape(c + vec2(0., .02 * sin(u_t * .5)));
    float tone = smoothstep(.06, -.1, d) * (.82 + .18 * sin(u_t * 1.3 + id.x * .35 + id.y * .2));
    tone += .06 * hash(id);
    float rad = .52 * sqrt(clamp(tone, 0., 1.));
    float dotm = smoothstep(rad, rad - .09, length(f));
    vec3 plate = k == 0 ? u_ink : u_accent;
    col *= mix(vec3(1.), plate, dotm * mix(.85, .7, pk));
  }
  gl_FragColor = vec4(col, 1.);
}`,

  // A page layout on a six-column grid; blocks resize and one highlighted block moves on each beat.
  web: `${HEAD}
void main(){
  vec2 uv = gl_FragCoord.xy / u_r;
  float px = 1. / u_r.y;
  vec2 g = uv * vec2(6., 4.);
  vec2 id = floor(g); vec2 f = fract(g);
  float beat = 2.6;
  float ph = floor(u_t / beat); float k = smoothstep(0., .4, fract(u_t / beat));
  float h0 = hash(id + ph), h1 = hash(id + ph + 1.);
  float ix = mix(.07 + .1 * h0, .07 + .1 * h1, k);
  float iy = mix(.1 + .25 * h0, .1 + .25 * h1, k);
  if (id.y > 2.5) { ix = .04; iy = .32; }
  vec2 lo = vec2(ix, iy * .5), hi = vec2(1. - ix, 1. - iy * .5);
  float w = 1.4 * px * 4.;
  float inside = step(lo.x, f.x) * step(lo.y, f.y) * step(f.x, hi.x) * step(f.y, hi.y);
  float inner = step(lo.x + w * 1.5, f.x) * step(lo.y + w * 2., f.y) * step(f.x, hi.x - w * 1.5) * step(f.y, hi.y - w * 2.);
  vec3 col = u_paper;
  float fr = fract(uv.x * 12.);
  float colLine = 1. - smoothstep(0., 1., min(fr, 1. - fr) * u_r.x / 12.);
  col = mix(col, u_ink, .08 * colLine);
  col = mix(col, u_ink, (inside - inner) * mix(.35, .6, u_a));
  vec2 hid = floor(vec2(hash(vec2(ph, 1.)) * 6., hash(vec2(ph, 2.)) * 3.));
  float hl = (id.x == hid.x && id.y == hid.y) ? 1. : 0.;
  col = mix(col, u_accent, hl * inner * k * mix(.5, .9, u_a));
  gl_FragColor = vec4(col, 1.);
}`,

  // A wireframe cube turning over a lattice floor, with a scan line sweeping the floor.
  product: `${HEAD}
vec3 vtx(float i){ return vec3(mod(i, 2.), mod(floor(i / 2.), 2.), mod(floor(i / 4.), 2.)) * 2. - 1.; }
vec2 proj(vec3 v){ float ry = u_t * .35; float rx = .55;
  v.xz = rot(ry) * v.xz; v.yz = rot(rx) * v.yz; v.z += 4.2; return v.xy / v.z * 1.25 + vec2(0., .12); }
void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * u_r) / u_r.y;
  float px = 1. / u_r.y;
  vec3 col = u_paper;
  float hy = -.12;
  float y = hy - uv.y;
  if (y > 0.) {
    float z = .32 / y; vec2 pl = vec2(uv.x * z, z + u_t * .25 * u_a);
    vec2 gd = abs(fract(pl * 2.) - .5) / fwidth(pl * 2.);
    float line = 1. - min(min(gd.x, gd.y), 1.);
    float fade = clamp(1.6 / z, 0., 1.);
    col = mix(col, u_ink, line * .28 * fade);
    float scan = sin(u_t * .6) * 2.2;
    col = mix(col, u_accent, smoothstep(.06, 0., abs(pl.x - scan)) * .55 * fade * u_a);
  }
  float d = 1e3;
  for (int i = 0; i < 8; i++) {
    for (int j = 0; j < 3; j++) {
      float fi = float(i); float b = pow(2., float(j));
      float bit = mod(floor(fi / b), 2.);
      float k = bit > .5 ? fi - b : fi + b;
      if (k > fi) d = min(d, seg(uv, proj(vtx(fi) * .55), proj(vtx(k) * .55)));
    }
  }
  col = mix(col, u_ink, smoothstep(px * 1.6, 0., d) * .85);
  gl_FragColor = vec4(col, 1.);
}`,

  // A field of nodes joined to their neighbours, with signals travelling along the links.
  ai: `${HEAD}
vec2 node(vec2 id){ float h = hash(id); return id + .5 + .3 * vec2(sin(u_t * .4 + h * 6.28), cos(u_t * .33 + h * 4.)); }
void main(){
  vec2 uv = gl_FragCoord.xy / u_r.y * 5.;
  float px = 5. / u_r.y;
  vec2 id = floor(uv);
  vec3 col = u_paper;
  float lines = 0., pulses = 0., dots = 0.;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 c = id + vec2(float(x), float(y));
      vec2 a = node(c);
      dots = max(dots, smoothstep(px * 4., px * 2., length(uv - a)));
      for (int n = 0; n < 2; n++) {
        vec2 o = n == 0 ? vec2(1., 0.) : vec2(0., 1.);
        if (hash(c + o * 7.) < .25) continue;
        vec2 b = node(c + o);
        float dl = seg(uv, a, b);
        lines = max(lines, smoothstep(px * 1.2, 0., dl));
        float s = fract(u_t * (.25 + .35 * hash(c + o)) + hash(c));
        pulses = max(pulses, smoothstep(px * 5., 0., length(uv - mix(a, b, s))));
      }
    }
  }
  col = mix(col, u_ink, lines * .22);
  col = mix(col, u_ink, dots * .8);
  col = mix(col, u_accent, pulses * mix(.35, 1., u_a));
  gl_FragColor = vec4(col, 1.);
}`,
};

/** Resolve a CSS colour token (any format the browser understands, oklch included) to linear-ish RGB 0..1. */
function tokenRGB(name: string): [number, number, number] {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#000";
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

export function CapabilityVisual({ kind, active, still }: { kind: VisualKind; active: boolean; still: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const awake = useRef(active ? 1 : 0.35);
  const target = useRef(active ? 1 : 0.35);

  useEffect(() => {
    target.current = active ? 1 : 0.35;
  }, [active]);

  useEffect(() => {
    const cv = canvas.current;
    // Weak devices keep the plain panel; nothing is compiled until the panel is close to the screen.
    if (!cv || !canRender3D()) return;
    type Live = { gl: WebGLRenderingContext; prog: WebGLProgram; buf: WebGLBuffer | null; uR: WebGLUniformLocation | null; uT: WebGLUniformLocation | null; uA: WebGLUniformLocation | null };
    let live: Live | null = null;
    let visible = false;
    let raf = 0;
    let time = 3.5;
    let last = performance.now();

    const setup = (): Live | null => {
      const gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false });
      if (!gl) return null;
      gl.getExtension("OES_standard_derivatives");
      const compile = (type: number, src: string) => {
        const sh = gl.createShader(type)!;
        gl.shaderSource(sh, type === gl.FRAGMENT_SHADER ? `#extension GL_OES_standard_derivatives : enable
${src}` : src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && process.env.NODE_ENV !== "production") console.error(gl.getShaderInfoLog(sh));
        return sh;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG[kind]));
      gl.linkProgram(prog);
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const u = (n: string) => gl.getUniformLocation(prog, n);
      gl.uniform3fv(u("u_paper"), tokenRGB("--color-paper-2"));
      gl.uniform3fv(u("u_ink"), tokenRGB("--color-ink"));
      gl.uniform3fv(u("u_accent"), tokenRGB("--color-lime-ink"));
      return { gl, prog, buf, uR: u("u_r"), uT: u("u_t"), uA: u("u_a") };
    };

    const size = () => {
      // One pixel per CSS pixel: these are soft, textural visuals and do not need retina density.
      cv.width = Math.max(1, Math.round(cv.clientWidth));
      cv.height = Math.max(1, Math.round(cv.clientHeight));
    };
    const draw = () => {
      if (!live) return;
      const { gl, uR, uT, uA } = live;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(uR, cv.width, cv.height);
      gl.uniform1f(uT, time);
      gl.uniform1f(uA, awake.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      awake.current += (target.current - awake.current) * Math.min(1, dt * 4);
      time += dt * (0.35 + 0.65 * awake.current);
      draw();
      raf = visible ? requestAnimationFrame(loop) : 0;
    };

    const ro = new ResizeObserver(() => {
      size();
      draw();
    });
    ro.observe(cv);
    // Compile when the panel first reaches the screen (never during page load), animate only while on it.
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !live) {
          live = setup();
          size();
          draw();
        }
        const onScreen = e.intersectionRatio > 0;
        visible = onScreen && !still;
        if (visible && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(loop);
        }
      },
      { threshold: [0, 0.01] },
    );
    io.observe(cv);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      // Free what we made, but keep the context: a remount of the same canvas gets this one back.
      if (live) {
        live.gl.deleteBuffer(live.buf);
        live.gl.deleteProgram(live.prog);
      }
    };
  }, [kind, still]);

  return <canvas ref={canvas} aria-hidden className="block h-full w-full" />;
}

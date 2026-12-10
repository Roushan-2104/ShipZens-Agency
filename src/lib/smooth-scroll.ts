import type Lenis from "lenis";

/** The page's one Lenis instance, or null before it starts, under reduced motion, or on the server. */
let instance: Lenis | null = null;

export function setSmoothScroll(l: Lenis | null) {
  instance = l;
}

/** Hold the page still while something sits over it (a modal), and let it go again. */
export function pauseSmoothScroll() {
  instance?.stop();
}

export function resumeSmoothScroll() {
  instance?.start();
}

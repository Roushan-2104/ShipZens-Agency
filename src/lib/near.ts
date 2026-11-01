import { type RefObject, useEffect, useRef } from "react";

/**
 * A ref that is true while the element is within about a screen of the viewport. Per-frame work
 * checks it first, so sections far off screen cost nothing.
 */
export function useNearViewport(el: RefObject<HTMLElement | null>, margin = "100% 0px") {
  const near = useRef(false);
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const io = new IntersectionObserver(([e]) => {
      near.current = e.isIntersecting;
    }, { rootMargin: margin });
    io.observe(node);
    return () => io.disconnect();
  }, [el, margin]);
  return near;
}

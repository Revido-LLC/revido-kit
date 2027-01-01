"use client";

import { useEffect, type RefObject } from "react";
import { observeResize } from "./use-resize-observer";

/** Rem. How wide the fades are that `scroll-fade-x` and `scroll-fade-y` draw with a scroll timeline. @internal */
export const SCROLL_FADE = 1.5;

const hasScrollTimelines = () => typeof CSS === "undefined" || typeof CSS.supports !== "function" || CSS.supports("animation-timeline: scroll()");

/**
 * Keeps the fades of an element with `scroll-fade-x` or `scroll-fade-y` up to date where the browser has no scroll
 * timelines, which move them without a script. In every other browser it does nothing. Pass `isOn: false` while the
 * element has no such class.
 * @internal
 */
export function useScrollFade(ref: RefObject<HTMLElement | null>, axis: "x" | "y" = "x", isOn = true): void {
  useEffect(() => {
    const element = ref.current;
    if (!element || !isOn || hasScrollTimelines()) return;
    const update = () => {
      // In a right-to-left page `scrollLeft` runs from 0 to below 0.
      const before = Math.abs(axis === "x" ? element.scrollLeft : element.scrollTop);
      const after = (axis === "x" ? element.scrollWidth - element.clientWidth : element.scrollHeight - element.clientHeight) - before;
      for (const [edge, hidden] of [["start", before], ["end", after]] as const) {
        // Grows with the first pixels that are hidden, so it does not appear at once.
        element.style.setProperty(`--kit-fade-${edge}`, hidden > 1 ? `min(${Math.round(hidden)}px, ${SCROLL_FADE}rem)` : "0px");
      }
    };
    update();
    element.addEventListener("scroll", update, { passive: true });
    let stopObserving = observeResize([element, ...element.children], update);
    const mutation = new MutationObserver(() => {
      stopObserving();
      stopObserving = observeResize([element, ...element.children], update);
      update();
    });
    mutation.observe(element, { childList: true });
    return () => {
      element.removeEventListener("scroll", update);
      stopObserving();
      mutation.disconnect();
      element.style.removeProperty("--kit-fade-start");
      element.style.removeProperty("--kit-fade-end");
    };
  }, [ref, axis, isOn]);
}

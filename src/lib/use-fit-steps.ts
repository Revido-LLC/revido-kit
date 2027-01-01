"use client";

import { type RefObject } from "react";
import { observeResize } from "./use-resize-observer";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";

/**
 * Steps a line of text down until its longest word fits, so a number stays whole in a narrow place. Sets `data-fit` on
 * the element: absent at full size, then 1 up to `steps`. The caller gives each step its type size, and lets the last
 * one break, for a place where nothing fits. Text with spaces still wraps at them, at full size.
 * @internal
 */
export function useFitSteps(ref: RefObject<HTMLElement | null>, steps: number) {
  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      delete element.dataset.fit;
      for (let step = 1; step <= steps && element.scrollWidth > element.clientWidth; step++) element.dataset.fit = String(step);
    };
    measure();
    let width = element.clientWidth;
    // A new size of the text changes the height only.
    const stopObserving = observeResize([element], () => {
      if (element.clientWidth === width) return;
      width = element.clientWidth;
      measure();
    });
    void document.fonts?.ready.then(measure);
    if (typeof MutationObserver === "undefined") return stopObserving;
    const mutationObserver = new MutationObserver(measure);
    mutationObserver.observe(element, { subtree: true, childList: true, characterData: true });
    return () => { mutationObserver.disconnect(); stopObserving(); };
  }, [ref, steps]);
}

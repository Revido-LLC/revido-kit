"use client";

import type { RefObject } from "react";
import { rootRem } from "./root-rem";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";
import { observeResize } from "./use-resize-observer";

export interface PressSpan {
  start: number;
  end: number;
}

/**
 * Where each mark on a line can be pressed, when some are drawn smaller than `min`: every span is at least `min` long,
 * none overlaps the next, and all together they move as little as possible. Marks that are large enough and have no
 * small neighbour keep their own span. Takes the marks in order.
 */
export function pressSpans(marks: readonly PressSpan[], min: number): PressSpan[] {
  // Without the room that each span needs, the edges only have to keep their order: an isotonic regression.
  const pools: { sum: number; count: number }[] = [];
  const add = (edge: number) => {
    let pool = { sum: edge, count: 1 };
    while (pools.length && pools.at(-1)!.sum / pools.at(-1)!.count > pool.sum / pool.count) {
      const before = pools.pop()!;
      pool = { sum: before.sum + pool.sum, count: before.count + pool.count };
    }
    pools.push(pool);
  };
  marks.forEach((mark, index) => { add(mark.start - index * min); add(mark.end - (index + 1) * min); });
  const edges = pools.flatMap(({ sum, count }) => Array.from({ length: count }, () => sum / count));
  return marks.map((_, index) => ({ start: edges[index * 2]! + index * min, end: edges[index * 2 + 1]! + (index + 1) * min }));
}

/**
 * Gives small controls in a row at least 24px to press (WCAG 2.5.8) without drawing them larger: the parts of a bar,
 * the parts of a date. Measures every `selector` inside `ref` along `axis`, apart for each parent element, and passes
 * the result on in CSS. The controls take `pressSpanTarget` from `control-styles.ts`, which reads it.
 * @internal
 */
export function usePressSpans(ref: RefObject<HTMLElement | null>, selector: string, axis: "x" | "y") {
  useIsomorphicLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let stopObserving = () => {};
    const measure = () => {
      const min = 1.5 * rootRem();
      const rows = new Map<Element | null, HTMLElement[]>();
      for (const element of root.querySelectorAll<HTMLElement>(selector)) {
        const row = rows.get(element.parentElement);
        if (row) row.push(element);
        else rows.set(element.parentElement, [element]);
      }
      for (const row of rows.values()) {
        const marks = row.map((element) => {
          const start = axis === "x" ? element.offsetLeft : element.offsetTop;
          return { element, start, end: start + (axis === "x" ? element.offsetWidth : element.offsetHeight) };
        }).sort((a, b) => a.start - b.start || a.end - b.end);
        // Nothing is laid out: a hidden panel, or no browser.
        if (marks.every(({ start, end }) => start === end)) continue;
        pressSpans(marks, min).forEach((span, index) => {
          const { element, start, end } = marks[index]!;
          element.style.setProperty("--press-before", `${start - span.start}px`);
          element.style.setProperty("--press-after", `${span.end - end}px`);
        });
      }
    };
    const observe = () => {
      stopObserving();
      stopObserving = observeResize([root, ...root.querySelectorAll(selector)], measure);
    };
    measure();
    observe();
    if (typeof MutationObserver === "undefined") return () => stopObserving();
    // Text that changes inside a line of text changes no box that can be observed.
    const mutationObserver = new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList")) observe();
      measure();
    });
    mutationObserver.observe(root, { subtree: true, childList: true, characterData: true });
    return () => { mutationObserver.disconnect(); stopObserving(); };
  }, [ref, selector, axis]);
}

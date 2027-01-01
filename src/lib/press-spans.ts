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
 * small neighbour keep their own span. Takes the marks in order. `room` is what no span may reach outside of; where it
 * is too short for all of them they share it.
 */
export function pressSpans(marks: readonly PressSpan[], min: number, room: PressSpan = { start: -Infinity, end: Infinity }): PressSpan[] {
  const least = Math.min(min, (room.end - room.start) / marks.length);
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
  marks.forEach((mark, index) => { add(mark.start - index * least); add(mark.end - (index + 1) * least); });
  // With limits on both sides the answer is the same one, cut off at them.
  const last = room.end - marks.length * least;
  const edges = pools.flatMap(({ sum, count }) => Array.from({ length: count }, () => Math.max(room.start, Math.min(last, sum / count))));
  return marks.map((_, index) => ({ start: edges[index * 2]! + index * least, end: edges[index * 2 + 1]! + (index + 1) * least }));
}

/**
 * What an area may cover before its page or scroller has more to scroll, along an axis of the window: the scroller as it
 * lies there unscrolled, and what is in it already.
 */
function scrollerRoom(element: HTMLElement, axis: "x" | "y"): PressSpan {
  let scroller = element.parentElement;
  while (scroller && scroller !== document.body && scroller !== document.documentElement && /^(?:visible|)$/.test(getComputedStyle(scroller)[axis === "x" ? "overflowX" : "overflowY"])) scroller = scroller.parentElement;
  if (!scroller || scroller === document.body) scroller = document.documentElement;
  const spanOf = (rect: DOMRect) => axis === "x" ? { start: rect.left, end: rect.right } : { start: rect.top, end: rect.bottom };
  const box = spanOf(scroller.getBoundingClientRect());
  const isPage = scroller === document.documentElement;
  const scrolled = isPage ? 0 : axis === "x" ? scroller.scrollLeft : scroller.scrollTop;
  const start = box.start + (axis === "x" ? scroller.clientLeft : scroller.clientTop) - scrolled;
  const inside = [...scroller.children].map((child) => spanOf(child.getBoundingClientRect())).filter((span) => span.end > span.start);
  return {
    start: Math.min(start, ...inside.map((span) => span.start)),
    end: Math.max(start + (axis === "x" ? scroller.clientWidth : scroller.clientHeight), ...inside.map((span) => span.end)),
  };
}

/**
 * Gives small controls in a row at least 24px to press (WCAG 2.5.8) without drawing them larger: the parts of a bar,
 * the parts of a date. Measures every `selector` inside `ref` along `axis`, apart for each parent element, and passes
 * the result on in CSS. The controls take `pressSpanTarget` from `control-styles.ts`, which reads it. With
 * `staysInside` a row that has the room keeps the areas between its own ends, as the parts of one bar do. No row reaches
 * so far that something has to scroll.
 * @internal
 */
export function usePressSpans(ref: RefObject<HTMLElement | null>, selector: string, axis: "x" | "y", staysInside = false) {
  useIsomorphicLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let stopObserving = () => {};
    const measured = new WeakMap<Element, string>();
    const measure = (onlyMoved = false) => {
      const min = 1.5 * rootRem();
      const rows = new Map<Element | null, HTMLElement[]>();
      for (const element of root.querySelectorAll<HTMLElement>(selector)) {
        const row = rows.get(element.parentElement);
        if (row) row.push(element);
        else rows.set(element.parentElement, [element]);
      }
      // Everything is read before the first area changes, so the page is laid out once.
      const areas: { element: HTMLElement; before: number; after: number }[] = [];
      for (const row of rows.values()) {
        const marks = row.map((element) => {
          const start = axis === "x" ? element.offsetLeft : element.offsetTop;
          return { element, start, end: start + (axis === "x" ? element.offsetWidth : element.offsetHeight) };
        }).sort((a, b) => a.start - b.start || a.end - b.end);
        // Nothing is laid out: a hidden panel, or no browser.
        if (marks.every(({ start, end }) => start === end)) continue;
        // Typing in a long page of fields asks often, and the room around a row is the costly part to read.
        const parent = marks[0]!.element.parentElement;
        const places = marks.map(({ start, end }) => `${start}-${end}`).join();
        if (onlyMoved && parent && measured.get(parent) === places) continue;
        if (parent) measured.set(parent, places);
        const first = marks[0]!;
        const bar = { start: first.start, end: Math.max(...marks.map(({ end }) => end)) };
        let room = bar;
        if (!staysInside || bar.end - bar.start < marks.length * min) {
          const rect = first.element.getBoundingClientRect();
          const origin = (axis === "x" ? rect.left : rect.top) - first.start;
          const around = scrollerRoom(first.element, axis);
          room = { start: Math.min(bar.start, around.start - origin), end: Math.max(bar.end, around.end - origin) };
        }
        pressSpans(marks, min, room).forEach((span, index) => {
          const { element, start, end } = marks[index]!;
          areas.push({ element, before: start - span.start, after: span.end - end });
        });
      }
      for (const { element, before, after } of areas) {
        element.style.setProperty("--press-before", `${before}px`);
        element.style.setProperty("--press-after", `${after}px`);
      }
    };
    const observe = () => {
      stopObserving();
      stopObserving = observeResize([root, ...root.querySelectorAll(selector)], () => measure());
    };
    measure();
    observe();
    if (typeof MutationObserver === "undefined") return () => stopObserving();
    // Text that changes inside a line of text changes no box that can be observed.
    const mutationObserver = new MutationObserver((records) => {
      const hasNewParts = records.some((record) => record.type === "childList");
      if (hasNewParts) observe();
      measure(!hasNewParts);
    });
    mutationObserver.observe(root, { subtree: true, childList: true, characterData: true });
    return () => { mutationObserver.disconnect(); stopObserving(); };
  }, [ref, selector, axis, staysInside]);
}

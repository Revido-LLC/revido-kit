"use client";

import { useRef, useState, type RefObject } from "react";
import { useResizeObserver } from "../../lib/use-resize-observer";

/** The box a trail has to fit, set by the surface around it (a record header). Elsewhere names only truncate. */
const FIT_BOX = "[data-breadcrumb-fit]";

/**
 * The most crumbs at the end of the trail that fit next to the "…" button; at least the last one. `null`: everything
 * fits. `widths` are the entries as shown; only the last `countable` are crumbs without a hidden one between them.
 * @internal
 */
export function fittingTail(widths: readonly number[], countable: number, available: number, gap: number, overflow: number): number | null {
  const total = widths.reduce((sum, width) => sum + width, 0) + gap * (widths.length - 1);
  // Subpixel widths may add up to just over a box they fit in.
  if (widths.length < 2 || total <= available + 1) return null;
  let tail = 0;
  let used = overflow;
  for (let index = widths.length - 1; index > 0 && tail < countable; index -= 1) {
    used += gap + widths[index]!;
    if (used > available + 1) break;
    tail += 1;
  }
  return Math.max(tail, 1);
}

/**
 * How many crumbs at the end of a trail to show so their names stay readable, or `null` for all of them. It measures
 * only inside a box marked `data-breadcrumb-fit`, when the trail appears and whenever the box changes size.
 * @internal
 */
export function useFittedTail(ref: RefObject<HTMLElement | null>, crumbs: readonly string[], countable: number, size: string): number | null {
  // Another trail starts complete, because only crumbs on the page can be measured.
  const trail = JSON.stringify([size, crumbs]);
  const [fitted, setFitted] = useState<{ trail: string; tail: number | null }>({ trail, tail: null });
  const measured = useRef<{ trail: string; widths: number[]; gap: number; overflow: number } | null>(null);
  const tail = fitted.trail === trail ? fitted.tail : null;

  useResizeObserver(ref, (nav) => {
    const box = nav.closest(FIT_BOX);
    const list = nav.querySelector("ol");
    if (!box || !list || box.clientWidth === 0) return;
    if (tail === null && list.children.length === crumbs.length) {
      // Natural widths: without a limit on the list nothing in it shrinks. Undone before the browser paints.
      list.style.width = "max-content";
      const widths = Array.from(list.children, (crumb) => parseFloat(getComputedStyle(crumb).width) || 0);
      const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
      const separator = parseFloat(getComputedStyle(list.querySelector(":scope > li > svg") ?? list).width) || 0;
      const link = list.querySelector("a, [role=link], [role=button]");
      // The "…" button is a square of the crumb height, followed by a separator.
      const overflow = (link ? parseFloat(getComputedStyle(link).height) || 0 : 0) + gap + separator;
      list.style.removeProperty("width");
      measured.current = { trail, widths, gap, overflow };
    }
    if (measured.current?.trail !== trail) return;
    const { widths, gap, overflow } = measured.current;
    const next = fittingTail(widths, countable, box.clientWidth, gap, overflow);
    setFitted((current) => current.trail === trail && current.tail === next ? current : { trail, tail: next });
  }, [trail, tail], { also: (nav) => [nav.closest(FIT_BOX)] });

  return tail;
}

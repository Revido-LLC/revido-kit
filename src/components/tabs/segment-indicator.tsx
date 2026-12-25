"use client";

import { useEffect, useState, type RefObject } from "react";
import { isKeyboardModality } from "../../lib/interaction-modality";
import { cn } from "../../lib/cn";
import { segmentStyles } from "./segment-styles";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";

/**
 * The sliding selected pill shared by `Tabs` and `SegmentedControl`. The two
 * components stay semantically separate (tablist with panels vs. radiogroup
 * view switch) but share one visual contract: `segment-styles.ts` for the
 * static look and this file for the motion.
 */

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Measures the selected segment inside the track (offset geometry, so it is
 * unaffected by transforms) and re-measures when the selection attribute
 * changes, segments are added or removed, or the track or any segment resizes
 * (label/icon changes, responsive label hiding, font load). Observing the DOM
 * means it works for controlled and uncontrolled selection alike.
 *
 * `animated` stays false for the first measurement so the pill never slides in
 * from nowhere on mount. `box` is null until something can be measured (SSR,
 * jsdom, hidden tracks), so callers fall back to the static selected styling.
 *
 * @param segmentSelector CSS selector matching every segment in the track; the
 *   selected one must also carry `data-selected="true"`.
 * @param deps extra values that should force a re-measure.
 */
export function useSegmentIndicator(
  trackRef: RefObject<HTMLElement | null>,
  segmentSelector: string,
  deps: ReadonlyArray<unknown> = [],
) {
  const [box, setBox] = useState<Box | null>(null);
  const [animated, setAnimated] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => measure());
    const observeSegments = () => {
      if (!resizeObserver) return;
      resizeObserver.disconnect();
      resizeObserver.observe(track);
      for (const segment of track.querySelectorAll(segmentSelector)) resizeObserver.observe(segment);
    };
    function measure() {
      const selected = track!.querySelector<HTMLElement>(`${segmentSelector}[data-selected="true"]`);
      if (!selected || selected.offsetWidth === 0 || selected.offsetHeight === 0) {
        setBox((prev) => (prev === null ? prev : null));
        return;
      }
      let x = selected.offsetLeft;
      let y = selected.offsetTop;
      // Sidebar rows can live in positioned groups. Accumulate their offsets
      // up to the track's indicator origin; direct tab segments stay unchanged.
      let parent = selected.offsetParent as HTMLElement | null;
      while (parent && parent !== track && parent !== track!.offsetParent) {
        x += parent.offsetLeft;
        y += parent.offsetTop;
        parent = parent.offsetParent as HTMLElement | null;
      }
      const next = { x, y, width: selected.offsetWidth, height: selected.offsetHeight };
      setBox((prev) => (prev && prev.x === next.x && prev.y === next.y && prev.width === next.width && prev.height === next.height ? prev : next));
    }
    measure();
    observeSegments();
    if (typeof MutationObserver === "undefined") return () => resizeObserver?.disconnect();
    const mutationObserver = new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList")) observeSegments();
      measure();
    });
    mutationObserver.observe(track, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-selected"] });
    return () => {
      mutationObserver.disconnect();
      resizeObserver?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackRef, segmentSelector, ...deps]);

  const measured = box !== null;
  useEffect(() => {
    if (!measured) return;
    const frame = requestAnimationFrame(() => setAnimated(true));
    return () => cancelAnimationFrame(frame);
  }, [measured]);

  return { box, animated };
}

export interface SegmentIndicatorProps {
  box: Box | null;
  animated: boolean;
  /** `data-slot` of the indicator element, e.g. `tabs-indicator`. */
  slot: string;
  /** Surface/radius overrides for navigation that shares the segment motion. */
  className?: string;
}

/**
 * The decorative pill. Render it as a sibling before the segments, inside a
 * positioned ancestor that is the segments' offset parent. Renders nothing
 * until the selected segment has been measured. From the keyboard it jumps: with
 * an arrow key held it would trail behind the selection.
 */
export function SegmentIndicator({ box, animated, slot, className }: SegmentIndicatorProps) {
  if (!box) return null;
  return (
    <span
      aria-hidden="true"
      data-slot={slot}
      className={cn(

        // direction-exception: indicator uses measured physical coordinates

        // position-exception: animated indicator overlays measured tabs
        "pointer-events-none absolute top-0 left-0 rounded-button-inner",
        segmentStyles.pill,
        animated && !isKeyboardModality() && "transition-[transform,width,height] duration-(--duration-base) ease-emphasized motion-reduce:transition-none",
        className,
      )}
      style={{ width: box.width, height: box.height, transform: `translate(${box.x}px, ${box.y}px)` }}
    />
  );
}

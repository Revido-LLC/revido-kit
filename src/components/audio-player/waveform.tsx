"use client";

import { memo, useMemo, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";

/** One bar and the space after it. */
const BAR_STEP = 4;
const SERVER_BARS = 40;

/** One height per bar, from 0 to 1. `peaks` may have any scale and any length: the loudest reaches the full height. */
export function barHeights(peaks: readonly number[] | undefined, count: number): number[] | undefined {
  const values = peaks?.map((peak) => (Number.isFinite(peak) ? Math.max(0, peak) : 0));
  const loudest = values?.reduce((most, value) => Math.max(most, value), 0);
  if (!values || !loudest) return undefined;
  if (count > values.length) {
    // More bars than measurements: a straight line between two of them, or a wide player shows steps.
    return Array.from({ length: count }, (_, index) => {
      const at = count > 1 ? (index * (values.length - 1)) / (count - 1) : 0;
      const before = values[Math.floor(at)]!;
      return (before + (values[Math.ceil(at)]! - before) * (at % 1)) / loudest;
    });
  }
  return Array.from({ length: count }, (_, index) => {
    const start = Math.floor((index * values.length) / count);
    const end = Math.max(start + 1, Math.floor(((index + 1) * values.length) / count));
    return values.slice(start, end).reduce((most, value) => Math.max(most, value), 0) / loudest;
  });
}

/**
 * The bars of a sound, in the part that has been played and the part that has not. Without `peaks` every bar is equal:
 * a track, not a waveform that nobody measured. Two paths, however many bars, so a long chat stays light.
 */
export const Waveform = memo(function Waveform({ peaks }: { peaks?: readonly number[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(SERVER_BARS);
  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => { if (element.clientWidth > 0) setCount(Math.max(1, Math.floor(element.clientWidth / BAR_STEP))); };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const { path, isMeasured } = useMemo(() => {
    const heights = barHeights(peaks, count);
    // The round ends of a bar stand outside its line, so a line runs from 6% to 94% of the height.
    const bars = Array.from({ length: count }, (_, index) => {
      const half = heights ? Math.max(1, heights[index]! * 44) : 6;
      return `M${index + 0.5} ${(50 - half).toFixed(1)}V${(50 + half).toFixed(1)}`;
    });
    return { path: bars.join(""), isMeasured: Boolean(heights) };
  }, [peaks, count]);
  const layer = (className: string) => (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${count} 100`}
      preserveAspectRatio="none"
      fill="none"
      className={cn(
        // position-exception: the played part lies exactly over the whole track
        "absolute inset-0 size-full stroke-current",
        className,
      )}
    >
      <path d={path} strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
  return (
    <div ref={ref} data-slot="audio-player-waveform" data-measured={isMeasured || undefined} className="relative size-full rtl:rotate-180">
      {layer("audio-unplayed text-foreground/40")}
      {layer("audio-played text-primary-text")}
    </div>
  );
});

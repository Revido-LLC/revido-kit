"use client";

import { useEffect, type DependencyList, type RefObject } from "react";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";

/** Whether the browser reports size changes at all. */
export const canObserveResize = () => typeof ResizeObserver !== "undefined";

/**
 * Watches elements for size changes and returns the function that stops it. The browser also calls `onResize` once
 * when it starts. Without `ResizeObserver` nothing is watched. For an effect that has more to set up and clean up than
 * the observer; otherwise use `useResizeObserver`.
 * @internal
 */
export function observeResize(elements: Iterable<Element | null | undefined>, onResize: (entries: readonly ResizeObserverEntry[]) => void): () => void {
  if (!canObserveResize()) return () => {};
  const observer = new ResizeObserver((entries) => onResize(entries));
  for (const element of elements) if (element) observer.observe(element);
  return () => observer.disconnect();
}

export interface UseResizeObserverOptions<T> {
  /** Other elements to watch along with the one in the ref. */
  also?: (element: T) => Iterable<Element | null | undefined>;
  /** Also calls `onResize` itself before the first paint, with no entries, so a first measurement never flashes. */
  measuresFirst?: boolean;
}

/**
 * Calls `onResize` when the element in `ref` changes size, and once when watching starts. As in an effect, `onResize`
 * sees the values of the render in which `deps` last changed.
 * @internal
 */
export function useResizeObserver<T extends Element>(
  ref: RefObject<T | null>,
  onResize: (element: T, entries: readonly ResizeObserverEntry[]) => void,
  deps: DependencyList,
  { also, measuresFirst = false }: UseResizeObserverOptions<T> = {},
): void {
  const watch = () => {
    const element = ref.current;
    if (!element) return;
    if (measuresFirst) onResize(element, []);
    return observeResize([element, ...(also?.(element) ?? [])], (entries) => onResize(element, entries));
  };
  // Fixed for the life of a component: every caller passes a literal.
  const useWatchEffect = measuresFirst ? useIsomorphicLayoutEffect : useEffect;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller lists what `onResize` and `also` read.
  useWatchEffect(watch, deps);
}

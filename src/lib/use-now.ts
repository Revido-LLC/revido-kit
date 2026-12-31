"use client";

import { useSyncExternalStore } from "react";

/** One clock for every relative time on the page. It only runs while something shows one. */
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let now = 0;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  timer ??= setInterval(() => {
    now = Date.now();
    for (const each of listeners) each();
  }, 30_000);
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    clearInterval(timer);
    timer = undefined;
  };
}

function current(): number {
  // Stable between two reads of one render; fresh again for a render that starts without a running clock.
  if (!timer && Date.now() - now > 1000) now = Date.now();
  return now;
}

const still = () => () => undefined;

/**
 * The time, twice a minute. Undefined on the server and in the first client render, where a relative time would not match
 * what the server wrote. `isLive` false reads the clock once and does not follow it.
 * @internal
 */
export function useNow(isLive: boolean): number | undefined {
  return useSyncExternalStore<number | undefined>(isLive ? subscribe : still, isLive ? current : () => undefined, () => undefined);
}

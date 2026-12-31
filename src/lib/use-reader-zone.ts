"use client";

import { useSyncExternalStore } from "react";

const never = () => () => undefined;

/**
 * The time zone to write a time in: the given one, else the reader's own (undefined, which is what `Intl` takes for it).
 * The server may live in another zone, so it and the first client render write UTC, and the reader's zone comes right after.
 * @internal
 */
export function useReaderZone(timeZone?: string): string | undefined {
  const isHydrated = useSyncExternalStore(never, () => true, () => false);
  return timeZone || (isHydrated ? undefined : "UTC");
}

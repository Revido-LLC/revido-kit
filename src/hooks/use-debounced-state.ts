"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/** Options for {@link useDebouncedState}. */
export interface UseDebouncedStateOptions {
  /** Apply the first value of a burst immediately instead of waiting for the delay. */
  leading?: boolean;
}

/** Imperative controls returned by {@link useDebouncedState}. */
export interface UseDebouncedStateControls {
  /** Drops any pending value and resets the leading-edge cooldown. */
  cancel: () => void;
  /** Applies a pending value immediately and clears the timers. */
  flush: () => void;
}

/** Setter returned by {@link useDebouncedState}. */
export type DebouncedStateSetter<T> = (next: T) => void;

/**
 * Debounced state with optional leading-edge updates. Unlike the gluestack
 * implementation this fixes, the leading cooldown is a timer of its own: after
 * a leading update the edge resets even when no second call ever arrives.
 */
export function useDebouncedState<T>(
  initialValue: T,
  delayMs: number,
  options: UseDebouncedStateOptions = {},
): readonly [T, DebouncedStateSetter<T>, UseDebouncedStateControls] {
  const { leading = false } = options;
  const [value, setValue] = useState<T>(initialValue);
  const pendingRef = useRef<{ value: T } | null>(null);
  const trailingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leadingRef = useRef(true);

  const clearTimers = useCallback(() => {
    if (trailingTimerRef.current !== null) {
      clearTimeout(trailingTimerRef.current);
      trailingTimerRef.current = null;
    }
    if (cooldownTimerRef.current !== null) {
      clearTimeout(cooldownTimerRef.current);
      cooldownTimerRef.current = null;
    }
  }, []);

  const setDebouncedValue = useCallback<DebouncedStateSetter<T>>(
    (next) => {
      if (leading && leadingRef.current) {
        leadingRef.current = false;
        // The immediate value supersedes anything still waiting to trail.
        clearTimers();
        pendingRef.current = null;
        setValue(next);
        // Independent cooldown: resets the leading edge after the window even
        // if this was the only call in the burst.
        cooldownTimerRef.current = setTimeout(() => {
          cooldownTimerRef.current = null;
          leadingRef.current = true;
        }, delayMs);
        return;
      }

      pendingRef.current = { value: next };
      if (trailingTimerRef.current !== null) clearTimeout(trailingTimerRef.current);
      trailingTimerRef.current = setTimeout(() => {
        trailingTimerRef.current = null;
        const pending = pendingRef.current;
        pendingRef.current = null;
        leadingRef.current = true;
        if (pending) setValue(pending.value);
      }, delayMs);
    },
    [clearTimers, delayMs, leading],
  );

  const cancel = useCallback(() => {
    clearTimers();
    pendingRef.current = null;
    leadingRef.current = true;
  }, [clearTimers]);

  const flush = useCallback(() => {
    clearTimers();
    const pending = pendingRef.current;
    pendingRef.current = null;
    leadingRef.current = true;
    if (pending) setValue(pending.value);
  }, [clearTimers]);

  // Never leave a timer running after unmount.
  useEffect(() => clearTimers, [clearTimers]);

  const controls = useMemo(() => ({ cancel, flush }), [cancel, flush]);

  return [value, setDebouncedValue, controls] as const;
}

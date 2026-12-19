"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Options for {@link useControllableState}. */
export interface UseControllableStateOptions<T> {
  /** Controlled value; when `undefined` the hook manages its own state. */
  value?: T;
  /** Initial value used while uncontrolled. */
  defaultValue: T;
  /** Called with the resolved next value after every update. */
  onChange?: (value: T) => void;
}

/** Setter that accepts a value or a functional updater, like `useState`. */
export type ControllableStateSetter<T> = (next: T | ((prev: T) => T)) => void;

/**
 * State that works both controlled and uncontrolled. The setter resolves
 * functional updaters against the current value in either mode, and `onChange`
 * is kept in a ref so an old setter never calls a stale callback.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateOptions<T>): readonly [T, ControllableStateSetter<T>] {
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<T>(defaultValue);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const resolvedValue = isControlled ? (value as T) : uncontrolledValue;

  const setValue = useCallback<ControllableStateSetter<T>>(
    (next) => {
      const nextValue =
        typeof next === "function" ? (next as (prev: T) => T)(resolvedValue) : next;
      if (!isControlled) setUncontrolledValue(nextValue);
      onChangeRef.current?.(nextValue);
    },
    [isControlled, resolvedValue],
  );

  return [resolvedValue, setValue] as const;
}

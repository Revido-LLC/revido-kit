"use client";

import { createContext, useContext, type ComponentType, type ReactNode } from "react";

/** Props accepted by a context provider created with {@link createKitContext}. */
export interface KitContextProviderProps<T> {
  /** Value shared with every consumer below this provider. */
  value: T;
  children: ReactNode;
}

/** Tuple returned by {@link createKitContext}: `[Provider, useKitContext]`. */
export type KitContext<T> = readonly [
  ComponentType<KitContextProviderProps<T>>,
  (consumerName: string) => T,
];

// Distinguishes "no provider above us" from a provider that legitimately
// supplies `undefined`, which `createContext(defaultValue)` alone cannot do.
const unprovided = Symbol("kit-context-unprovided");

/**
 * Creates a typed React context and its matching hook. The hook throws with a
 * message naming both the consumer and the root when it is used outside a
 * provider and no `defaultValue` was given.
 *
 * ```tsx
 * const [DialogProvider, useDialogContext] = createKitContext<DialogState>("Dialog");
 * ```
 */
export function createKitContext<T>(rootName: string, defaultValue?: T): KitContext<T> {
  const Context = createContext<T | typeof unprovided>(
    defaultValue === undefined ? unprovided : defaultValue,
  );

  function Provider({ value, children }: KitContextProviderProps<T>) {
    return <Context.Provider value={value}>{children}</Context.Provider>;
  }
  Provider.displayName = `${rootName}Provider`;

  function useKitContext(consumerName: string): T {
    const value = useContext(Context);
    if (value === unprovided) {
      throw new Error(`${consumerName} must be used within ${rootName}`);
    }
    return value as T;
  }

  return [Provider, useKitContext] as const;
}

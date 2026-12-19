"use client";

import { createContext, useContext, useMemo, type ComponentType, type ReactNode } from "react";

/** Props accepted by a style provider created with {@link createStyleContext}. */
export interface StyleProviderProps<TVariants> {
  /** Variants to merge over the ones inherited from the nearest parent provider. */
  value: Partial<TVariants>;
  children: ReactNode;
}

/** Result of {@link createStyleContext}. */
export interface StyleContext<TVariants> {
  /** Merges its `value` over the parent context and scopes it to its subtree. */
  StyleProvider: ComponentType<StyleProviderProps<TVariants>>;
  /** Reads the merged variants; safe to call without a provider. */
  useStyleContext: () => Partial<TVariants>;
}

/**
 * Creates a scoped style context for a component family. Providers merge
 * shallowly, so a nested provider can override one variant without mutating
 * the parent value or leaking into sibling subtrees.
 *
 * ```tsx
 * const { StyleProvider, useStyleContext } = createStyleContext<ButtonVariants>("Button");
 * ```
 */
export function createStyleContext<TVariants extends Record<string, unknown>>(
  scopeName: string,
): StyleContext<TVariants> {
  const Context = createContext<Partial<TVariants>>({});

  function StyleProvider({ value, children }: StyleProviderProps<TVariants>) {
    const parentValue = useContext(Context);
    // A fresh object per distinct input: spreading never mutates the parent,
    // and the memo keeps consumers stable when nothing changed.
    const mergedValue = useMemo(() => ({ ...parentValue, ...value }), [parentValue, value]);
    return <Context.Provider value={mergedValue}>{children}</Context.Provider>;
  }
  StyleProvider.displayName = `${scopeName}StyleProvider`;

  function useStyleContext(): Partial<TVariants> {
    return useContext(Context);
  }

  return { StyleProvider, useStyleContext };
}

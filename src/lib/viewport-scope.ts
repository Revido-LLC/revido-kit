"use client";

import { createContext, useContext } from "react";
import { useMediaQuery } from "./use-media-query";

export interface ViewportScope {
  /** Unknown until the first measurement. */
  width: number | undefined;
  /** Covers the visible part of the scope and holds its fixed layers, such as a Sheet. Null until it is there. */
  host: HTMLElement | null;
}

/** The part of the page that a `KitViewportScope` measures, or null where the window counts. @internal */
export const ViewportScopeContext = createContext<ViewportScope | null>(null);

/** Whether the `KitViewportScope` around it, or else the window, is at least this many px wide. False on the server. @internal */
export function useIsAtLeast(px: number): boolean {
  const scope = useContext(ViewportScopeContext);
  const isWideWindow = useMediaQuery(`(min-width: ${px}px)`);
  return scope ? (scope.width ?? 0) >= px : isWideWindow;
}

/** Whether it is narrower than this many px. Not the opposite of `useIsAtLeast`: on the server and before the first measurement both are false. @internal */
export function useIsBelow(px: number): boolean {
  const scope = useContext(ViewportScopeContext);
  const isNarrowWindow = useMediaQuery(`(max-width: ${px - 1}px)`);
  return scope ? scope.width !== undefined && scope.width < px : isNarrowWindow;
}

/** One set of classes for the window and one for a `KitViewportScope`, for an element whose `className` belongs to the app: `md:p-0` of the app replaces `md:p-6` and would not replace `at-md:p-6`. @internal */
export function useViewportClass(window: string, scope: string): string {
  return useContext(ViewportScopeContext) ? scope : window;
}

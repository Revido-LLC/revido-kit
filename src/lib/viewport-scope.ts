"use client";

import { createContext, useContext } from "react";
import { useMediaQuery } from "./use-media-query";

/** The part of the page that a `KitViewportScope` measures, or null where the window counts. `width` is unknown until the first measurement. @internal */
export const ViewportScopeContext = createContext<{ width: number | undefined } | null>(null);

/** Whether the `KitViewportScope` around it, or else the window, is at least this many px wide. False on the server. @internal */
export function useIsAtLeast(px: number): boolean {
  const scope = useContext(ViewportScopeContext);
  const isWideWindow = useMediaQuery(`(min-width: ${px}px)`);
  return scope ? (scope.width ?? 0) >= px : isWideWindow;
}

/** One set of classes for the window and one for a `KitViewportScope`, for an element whose `className` belongs to the app: `md:p-0` of the app replaces `md:p-6` and would not replace `at-md:p-6`. @internal */
export function useViewportClass(window: string, scope: string): string {
  return useContext(ViewportScopeContext) ? scope : window;
}

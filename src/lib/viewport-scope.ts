"use client";

import { createContext, useContext } from "react";
import { rootRem } from "./root-rem";
import { useMediaQuery } from "./use-media-query";

export interface ViewportScope {
  /** Unknown until the first measurement. */
  width: number | undefined;
  /** Covers the visible part of the scope and holds its fixed layers, such as a Sheet. Null until it is there. */
  host: HTMLElement | null;
}

/** The part of the page that a `KitViewportScope` measures, or null where the window counts. @internal */
export const ViewportScopeContext = createContext<ViewportScope | null>(null);

/**
 * Whether the `KitViewportScope` around it, or else the window, is at least this many rem wide: 48 for `md:` and `at-md:`.
 * In rem like those classes, so both change at the same width when the browser has a larger font. False on the server. @internal
 */
export function useIsAtLeast(rem: number): boolean {
  const scope = useContext(ViewportScopeContext);
  const isWideWindow = useMediaQuery(`(min-width: ${rem}rem)`);
  return scope ? scope.width !== undefined && scope.width >= rem * rootRem() : isWideWindow;
}

/** Whether it is narrower than this many rem. Not the opposite of `useIsAtLeast`: on the server and before the first measurement both are false. @internal */
export function useIsBelow(rem: number): boolean {
  const scope = useContext(ViewportScopeContext);
  const isNarrowWindow = useMediaQuery(`(width < ${rem}rem)`);
  return scope ? scope.width !== undefined && scope.width < rem * rootRem() : isNarrowWindow;
}

/** One set of classes for the window and one for a `KitViewportScope`, for an element whose `className` belongs to the app: `md:p-0` of the app replaces `md:p-6` and would not replace `at-md:p-6`. @internal */
export function useViewportClass(window: string, scope: string): string {
  return useContext(ViewportScopeContext) ? scope : window;
}

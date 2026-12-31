"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * available: a Page here may bleed (a real gutter is above it, not yet claimed).
 * inset: content here already sits inside the page padding.
 * edge: an edge surface here (PageEdge, Kanban) may break out to the panel edges.
 */
const PageGutterContext = createContext<{ available: boolean; inset: boolean; edge?: boolean } | null>(null);

/** Internal layout context: an actual inset may be consumed by one Page only. */
export function PageGutterProvider({ available, inset, edge = false, children }: { available: boolean; inset: boolean; edge?: boolean; children: ReactNode }) {
  return <PageGutterContext.Provider value={{ available, inset, edge }}>{children}</PageGutterContext.Provider>;
}

/** Internal read for Page and scrolling surfaces that need to preserve the gutter. */
export function usePageGutter() {
  return useContext(PageGutterContext);
}

/** Internal boundary: tabs can clip descendants, so bleeding cannot cross them. */
export function PageGutterBoundary({ children }: { children: ReactNode }) {
  const gutter = usePageGutter();
  return <PageGutterProvider available={false} inset={gutter?.inset ?? false}>{children}</PageGutterProvider>;
}

/** Internal: a panel over the page (dialog, sheet, drawer) and an app of its own have no page inset around them yet. */
export function PageGutterRoot({ children }: { children: ReactNode }) {
  return <PageGutterContext.Provider value={null}>{children}</PageGutterContext.Provider>;
}

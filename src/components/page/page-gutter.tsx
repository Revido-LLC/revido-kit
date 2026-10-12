"use client";

import { createContext, useContext, type ReactNode } from "react";

const PageGutterContext = createContext<{ available: boolean; inset: boolean } | null>(null);

/** Internal layout context: an actual inset may be consumed by one Page only. */
export function PageGutterProvider({ available, inset, children }: { available: boolean; inset: boolean; children: ReactNode }) {
  return <PageGutterContext.Provider value={{ available, inset }}>{children}</PageGutterContext.Provider>;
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

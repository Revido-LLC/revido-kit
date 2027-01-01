"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useResizeObserver } from "../lib/use-resize-observer";
import { ViewportScopeContext } from "../lib/viewport-scope";

export interface KitViewportScopeProps {
  /** The app or screen that takes its layout from the width of this region. */
  children: ReactNode;
  /** Classes for the region. It is as wide as its place; give it a height for an app that fills one, such as `h-full`. */
  className?: string;
}

/**
 * Lets an app shown in a part of a page, such as a preview or a split screen, take its layout from the width of that
 * part. `PageProvider`, `PageBar`, `PageHeader`, `PageContent`, `PageInset`, `PageEdge`, `FilterButton` and
 * `DisplayOptions` inside it follow the region; without it they follow the window. Layers that open over the page
 * still follow the window, because they have all of it. Write `at-sm:`, `at-md:`, `at-lg:` and `below-sm:` for the
 * same in your own classes: they follow the region in a scope, and the window elsewhere.
 */
export function KitViewportScope({ children, className }: KitViewportScopeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>();
  // The width a container query looks at: without the padding.
  useResizeObserver(ref, (element) => {
    const style = getComputedStyle(element);
    setWidth(element.clientWidth - (parseFloat(style.paddingInlineStart) || 0) - (parseFloat(style.paddingInlineEnd) || 0));
  }, [], { measuresFirst: true });
  const scope = useMemo(() => ({ width }), [width]);
  return (
    <ViewportScopeContext.Provider value={scope}>
      <div ref={ref} data-slot="kit-viewport-scope" className={cn("@container/kit-viewport min-w-0", className)}>{children}</div>
    </ViewportScopeContext.Provider>
  );
}

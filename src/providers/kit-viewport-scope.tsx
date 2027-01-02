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
 * part. `AppFrame`, `Sidebar`, `PageProvider`, `PageBar`, `PageHeader`, `PageContent`, `PageInset`, `PageEdge`,
 * `ResponsivePanel`, `FilterButton` and `DisplayOptions` inside it follow the region; without it they follow the window.
 * A `Sheet` slides in over the region instead of over the window. Other layers (Dialog, Popover, Menu) still have the
 * whole window. What is `fixed` inside stays in the region as well. Write `at-sm:`, `at-md:`, `at-lg:`, `below-sm:` and `below-md:` for the
 * same in your own classes: they follow the region in a scope, and the window elsewhere.
 */
export function KitViewportScope({ children, className }: KitViewportScopeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>();
  const [host, setHost] = useState<HTMLElement | null>(null);
  // The width a container query looks at: without the padding.
  useResizeObserver(ref, (element) => {
    const style = getComputedStyle(element);
    setWidth(element.clientWidth - (parseFloat(style.paddingInlineStart) || 0) - (parseFloat(style.paddingInlineEnd) || 0));
  }, [], { measuresFirst: true });
  const scope = useMemo(() => ({ width, host }), [width, host]);
  return (
    <ViewportScopeContext.Provider value={scope}>
      <div ref={ref} data-slot="kit-viewport-scope" className={cn("@container/kit-viewport relative min-w-0 [contain:layout]", className)}>
        {children}
        <div
          // position-exception: covers the region for its fixed layers; click-through, layers opt back in
          className="pointer-events-none absolute inset-0 z-modal overflow-clip"
        >
          {/* A region higher than the window: the layers stay in the part of it that is in view. */}
          <div ref={setHost} data-slot="kit-viewport-layers" className="sticky top-0 h-full max-h-dvh [contain:layout]" />
        </div>
      </div>
    </ViewportScopeContext.Provider>
  );
}

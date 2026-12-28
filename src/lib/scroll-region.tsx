"use client";

import { useRef, useState, type HTMLAttributes } from "react";
import { cn } from "./cn";
import { getTabbables } from "./tabbable";
import { useResizeObserver } from "./use-resize-observer";

export interface ScrollRegionProps extends HTMLAttributes<HTMLDivElement> {
  /** Leave the region out of the tab order when something in it takes focus, as the keyboard then scrolls it already. */
  skipWhenTabbable?: boolean;
}

/**
 * Takes focus only while there is something to scroll, so the keyboard reaches all of a wide table or a long list.
 * The caller sets the direction, such as `overflow-y-auto`.
 * @internal
 */
export function ScrollRegion({ children, className, skipWhenTabbable = false, ...props }: ScrollRegionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isStop, setIsStop] = useState(false);
  useResizeObserver(ref, (element) => {
    const scrolls = element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1;
    setIsStop(scrolls && !(skipWhenTabbable && getTabbables(element).length > 0));
  }, [children, skipWhenTabbable], { also: (element) => element.children });
  return <div {...props} ref={ref} tabIndex={isStop ? 0 : undefined} className={cn("min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-ring", isStop && "scrollbar-subtle", className)}>{children}</div>;
}

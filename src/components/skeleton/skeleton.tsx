import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

/**
 * A layout-shaped loading placeholder (pulsing sunken block; the pulse stops
 * under reduced motion). Size it with className to match the content it
 * stands in for.
 *
 * Use for page and panel loading together with the top progress bar. Don't
 * use a Spinner for page loading, and don't leave skeletons for errors or
 * empty results — show the empty/error state instead.
 */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      data-slot="skeleton"
      className={cn("animate-pulse rounded-control bg-background-active motion-reduce:animate-none", className)}
      {...props}
    />
  );
}

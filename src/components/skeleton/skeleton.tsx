import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { cardSurface, tableFrame, tableStyle } from "../../lib/surface-styles";
import { conversationRowStyle } from "../../lib/thread-styles";

export interface SkeletonProps extends ComponentProps<"div"> {
  /** Shape matching the loaded content. @default "block" */
  variant?: "block" | "list" | "conversations" | "table" | "card" | "stat";
  /** Number of placeholder rows for list, conversations and table presets. @default 3 */
  rows?: number;
  /** Number of equally sized cells for the table preset. @default 4 */
  columns?: number;
}

/**
 * A layout-shaped loading placeholder (pulsing sunken block; the pulse stops
 * under reduced motion). Size it with className to match the content it
 * stands in for, or use a list, conversations, table, card or stat preset. Presets are hidden
 * from assistive technology: label the enclosing loading region once.
 *
 * Use for page and panel loading together with the top progress bar. Don't
 * use a Spinner for page loading, and don't leave skeletons for errors or
 * empty results — show the empty/error state instead.
 */
export function Skeleton({ className, variant = "block", rows = 3, columns = 4, ...props }: SkeletonProps) {
  if (variant !== "block") {
    const rowCount = Math.max(1, Math.floor(rows));
    const columnCount = Math.max(1, Math.floor(columns));
    return <div {...props} aria-hidden data-slot="skeleton" data-variant={variant} className={cn(
      "min-w-0",
      variant === "list" && "flex flex-col",
      variant === "conversations" && conversationRowStyle.list,
      variant === "table" && [tableFrame, "overflow-hidden"],
      (variant === "card" || variant === "stat") && [cardSurface, "flex flex-col gap-3 p-4"],
      className,
    )}>
      {variant === "conversations" ? Array.from({ length: rowCount }, (_, index) => <div key={index} data-slot="skeleton-row" className={conversationRowStyle.row}>
        <Skeleton className="size-(--size-step-10) shrink-0 rounded-pill" />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className={cn("flex items-center justify-between gap-3", conversationRowStyle.line)}><Skeleton className="h-(--size-step-3) w-2/5" /><Skeleton className="h-(--size-step-2-5) w-(--size-step-8)" /></div>
          <div className={cn("flex items-center", conversationRowStyle.line)}><Skeleton className="h-(--size-step-3) w-4/5" /></div>
        </div>
      </div>) : variant === "list" ? Array.from({ length: rowCount }, (_, index) => <div key={index} data-slot="skeleton-row" className="flex h-row items-center gap-3 px-4 card-flush:px-(--card-inset)">
        <Skeleton className="size-(--size-step-5) shrink-0 rounded-pill" />
        <Skeleton className="h-(--size-step-3-5) flex-1" />
        <Skeleton className="h-(--size-step-3-5) w-(--size-step-16)" />
      </div>) : variant === "table" ? Array.from({ length: rowCount + 1 }, (_, index) => <div key={index} data-slot={index === 0 ? "skeleton-header" : "skeleton-row"} className={cn("grid items-center gap-6 px-4 card-flush:px-(--card-inset)", index === 0 ? ["h-(--size-step-10) border-b border-border", tableStyle.header] : "h-(--size-step-12) border-b border-border-subtle last:border-0")} style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}>
        {Array.from({ length: columnCount }, (_, cell) => <Skeleton key={cell} className="h-(--size-step-3-5)" />)}
      </div>) : <>
        <Skeleton className="h-(--size-step-3-5) w-1/2" />
        <Skeleton className={variant === "stat" ? "h-(--size-step-8) w-2/3" : "h-(--size-step-4) w-full"} />
        <Skeleton className="h-(--size-step-3-5) w-3/4" />
      </>}
    </div>;
  }
  return (
    <div
      aria-hidden
      data-slot="skeleton"
      data-variant="block"
      className={cn("animate-pulse rounded-control bg-background-active motion-reduce:animate-none", className)}
      {...props}
    />
  );
}

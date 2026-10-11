import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export interface ViewToolbarProps {
  /** Start: search and the Filter button. */
  children?: ReactNode;
  /**
   * End: how the list is shown — one `DisplayOptions` (layout, grouping,
   * ordering, properties, options). Never wraps; stays top-right at every width.
   */
  actions?: ReactNode;
  /**
   * Active filters (`FilterChips`): their own line under the toolbar, across
   * its whole width. Renders nothing when empty.
   */
  filters?: ReactNode;
  /** Names the toolbar for assistive tech, e.g. "Deal filters". */
  "aria-label": string;
  className?: string;
}

/**
 * The one row under a list page's title bar that controls what the list
 * shows and how: search and filters on the left, the Display control (layout,
 * grouping, ordering) on the right. Every list page uses it, so these controls
 * are always in the same place.
 *
 * Page anatomy: top bar (title + count, page actions) → **ViewToolbar** →
 * optional summary line (domain metrics, never the item count) → content.
 *
 * Line 1: search + Filter, then the Display control pushed to the right edge.
 * Line 2 (only while filters apply): the active filter chips across the full
 * width — never squeezed beside the Display control. Not for page actions such
 * as "New deal" (they belong in the top bar) and not a keyboard `Toolbar`
 * (it holds a text field, so arrow keys stay with the input).
 */
export function ViewToolbar({ children, actions, filters, "aria-label": ariaLabel, className }: ViewToolbarProps) {
  return (
    <div role="group" aria-label={ariaLabel} data-slot="view-toolbar" className={cn("flex min-w-0 flex-wrap items-center gap-2", className)}>
      {/* `contents`: search and Filter are items of the toolbar row itself, so a
          chip row they render with `order-2 basis-full` also spans the full width. */}
      <div data-slot="view-toolbar-start" className="contents">
        {children}
      </div>
      {actions ? (
        <div data-slot="view-toolbar-actions" className="order-1 ml-auto flex shrink-0 items-center gap-2">
          {actions}
        </div>
      ) : null}
      {filters ? (
        <div data-slot="view-toolbar-filters" className="order-2 min-w-0 basis-full empty:hidden">
          {filters}
        </div>
      ) : null}
    </div>
  );
}

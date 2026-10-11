import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export interface ViewToolbarProps {
  /** Start: search, Filter (+ its active chips), sort. Wraps onto more lines when needed. */
  children?: ReactNode;
  /**
   * End: how the list is shown — view switch (`SegmentedControl` with
   * `hideLabelsBelow="sm"`), display options, a ⋯ menu. Never wraps; stays
   * top-right at every width.
   */
  actions?: ReactNode;
  /** Names the toolbar for assistive tech, e.g. "Deal filters". */
  "aria-label": string;
  className?: string;
}

/**
 * The one row under a list page's title bar that controls what the list
 * shows and how: search and filters on the left, the view switch and display
 * options on the right. Every list page uses it, so the view switch is always
 * in the same place.
 *
 * Page anatomy: top bar (title + count, page actions) → **ViewToolbar** →
 * optional summary line (domain metrics, never the item count) → content.
 *
 * Only the start group wraps (active filter chips flow onto extra lines); the
 * end group keeps its size beside the first line. Not for page actions such
 * as "New deal" (they belong in the top bar) and not a keyboard `Toolbar`
 * (it holds a text field, so arrow keys stay with the input).
 */
export function ViewToolbar({ children, actions, "aria-label": ariaLabel, className }: ViewToolbarProps) {
  return (
    <div role="group" aria-label={ariaLabel} data-slot="view-toolbar" className={cn("flex min-w-0 items-start gap-2", className)}>
      <div data-slot="view-toolbar-start" className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        {children}
      </div>
      {actions ? (
        <div data-slot="view-toolbar-actions" className="flex shrink-0 items-center gap-2">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

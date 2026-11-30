import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export interface ViewToolbarProps {
  /** Start: search and the Filter button. */
  children?: ReactNode;
  /**
   * The view control: one `DisplayOptions` (layout, grouping, ordering,
   * properties, options). Sits right after the Filter button — Filter and
   * Display are one cluster on the left — and never wraps apart from it.
   */
  display?: ReactNode;
  /**
   * Trailing extras on the same line, pushed to the right edge: toolbar-level
   * actions that are not about the view itself (Export, Refresh, "Log time").
   * Never wraps. Omit it on most pages — page actions belong in `PageHeader`.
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
 * shows and how: search, Filter and the Display control (layout, grouping,
 * ordering) together on the left. Every list page uses it, so these controls
 * are always in the same place.
 *
 * Page anatomy: top bar (title + count, page actions) → **ViewToolbar** →
 * optional summary line (domain metrics, never the item count) → content.
 *
 * On narrow widths the search field flexes to the free width, Filter shows its icon only, and the trailing
 * `actions` stay at the end edge, so no className overrides are needed to fit a phone.
 *
 * Slots: `children` (search + Filter) → `display` (Display, right next to
 * Filter) → `actions` (optional trailing extras, right edge) → `filters`
 * (active chips, own full-width line while filters apply). Page actions such
 * as "New deal" belong in the top bar, and this is not a keyboard `Toolbar`
 * (it holds a text field, so arrow keys stay with the input).
 */
export function ViewToolbar({ children, display, actions, filters, "aria-label": ariaLabel, className }: ViewToolbarProps) {
  return (
    <div role="group" aria-label={ariaLabel} data-slot="view-toolbar" className={cn(
      "flex min-w-0 flex-wrap items-center gap-2",
      // The search field takes the free width and may shrink with the row; a width the app gives it wins (zero specificity).
      "[&_:where([data-slot=view-toolbar-start]>[data-slot=search-field])]:min-w-(--size-step-32) [&_:where([data-slot=view-toolbar-start]>[data-slot=search-field])]:flex-1 [&_:where([data-slot=view-toolbar-start]>[data-slot=search-field])]:basis-(--size-step-32)",
      className,
    )}>
      {/* `contents`: search and Filter are items of the toolbar row itself, so a
          chip row they render with `order-2 basis-full` also spans the full width. */}
      <div data-slot="view-toolbar-start" className="contents">
        {children}
      </div>
      {display ? (
        <div data-slot="view-toolbar-display" className="order-1 flex shrink-0 items-center gap-2">
          {display}
        </div>
      ) : null}
      {actions ? (
        <div data-slot="view-toolbar-actions" className="order-1 flex flex-1 shrink-0 items-center justify-end gap-2">{actions}</div>
      ) : null}
      {filters ? (
        <div data-slot="view-toolbar-filters" className="order-2 min-w-0 basis-full empty:hidden">
          {filters}
        </div>
      ) : null}
    </div>
  );
}

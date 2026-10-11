import { Fragment, type ReactNode } from "react";
import { cn } from "../../lib/cn";

export interface PageProps {
  children: ReactNode;
  /**
   * `full` (default): lists, boards, tables — full-bleed.
   * `narrow`: forms, settings, documents — centered, readable width.
   */
  width?: "full" | "narrow";
  /**
   * Fill the panel height and let the content scroll inside (boards, split
   * views). Default: the page grows and the shell scrolls.
   */
  fill?: boolean;
  className?: string;
}

/**
 * Every page's body, in this order: `PageHeader` (title, count, page actions)
 * → `ViewToolbar` (lists: search, Filter and Display together) → `PageSummary`
 * (optional metrics) → content. One vertical rhythm (gap-4) and one width
 * rule for the whole app; pages never invent their own outer spacing or title.
 */
export function Page({ children, width = "full", fill = false, className }: PageProps) {
  return (
    <div
      data-slot="page"
      data-width={width}
      className={cn(
        "flex w-full min-w-0 flex-col gap-4",
        width === "narrow" && "mx-auto max-w-3xl",
        fill && "h-full min-h-0 flex-1",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * The scrolling, padded area under the `PageBar` that holds every route's
 * `<Page>` — one inset (16px, 24px from md) for the whole app. Pages never add
 * their own outer padding or scroll container.
 */
export function PageContent({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      data-slot="page-content"
      // relative: absolutely positioned descendants (visually hidden inputs) scroll with the content.
      className={cn("relative flex min-h-0 flex-1 flex-col overflow-y-auto p-4 md:p-6", className)}
    >
      {children}
    </div>
  );
}

export interface PageSummaryItem {
  /** Stable key; defaults to the label. */
  id?: string;
  value: ReactNode;
  label: string;
  /** `primary` for the headline metric, `danger` for something needing attention. */
  tone?: "default" | "primary" | "danger";
  icon?: ReactNode;
}

const VALUE_TONE = {
  default: "text-foreground font-medium",
  primary: "text-primary-text font-semibold",
  danger: "text-destructive font-medium",
} as const;

/**
 * A list page's metrics in one quiet line under the `ViewToolbar` —
 * "€48k pipeline · €21k forecast · 2 overdue". Not the item count (that's the
 * count badge next to the title) and not for KPIs that need a card.
 */
export function PageSummary({ items, className }: { items: PageSummaryItem[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <dl data-slot="page-summary" className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-foreground-tertiary", className)}>
      {items.map((item, index) => {
        const tone = item.tone ?? "default";
        return (
          <Fragment key={item.id ?? item.label}>
            {index > 0 ? <span aria-hidden className="text-foreground-quaternary">·</span> : null}
            <div className={cn("flex items-center gap-1", tone === "danger" && "text-destructive")}>
              {item.icon}
              {/* dt before dd for assistive tech; the value still reads first. */}
              <dt className="order-last">{item.label}</dt>
              <dd className={cn("tabular-nums", VALUE_TONE[tone])}>{item.value}</dd>
            </div>
          </Fragment>
        );
      })}
    </dl>
  );
}

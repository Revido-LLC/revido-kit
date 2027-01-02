"use client";

import { Fragment, useContext, type ComponentProps, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { PageGutterProvider, usePageGutter } from "../../lib/page-gutter";
import { useViewportClass, ViewportScopeContext } from "../../lib/viewport-scope";

export interface PageProps extends ComponentProps<"div"> {
  /** The page's header and content. */
  children: ReactNode;
  /**
   * `full` (default): use all available width inside the shell gutter.
   * `narrow`: forms, settings, documents — centered, readable width.
   */
  width?: "full" | "narrow";
  /**
   * Lets edge surfaces inside — a board, split view or editor wrapped in PageEdge,
   * or a Kanban board — break out to the horizontal panel edges. The page itself
   * keeps the shell padding, so headers, tables, cards and custom rows need no
   * spacing of their own. Ignored with narrow or after another Page / Tabs has
   * consumed the nearest gutter.
   */
  bleed?: boolean;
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
 * rule for the whole app; PageContent owns the 16px / md:24px gutter. Pages
 * never add outer padding, containers or a title, and their children never
 * add side spacing: the padding belongs to the page, once. Use width="narrow"
 * for forms/settings/docs, and bleed when a board, split view or editor must
 * reach the panel edges — wrap that surface in PageEdge (Kanban boards break out
 * on their own); everything else stays inside the padding. Every Page and
 * Tabs/TabPanel is a boundary: nested bleeding pages never pull content across
 * a potentially clipping ancestor. Put bleed on the Page outside Tabs, not
 * inside its panel. Without a gutter provider nothing breaks out.
 * `data-bleed` reports an effective escape; `data-gutter` reports whether the
 * body is inset or reaches the panel edge (scrolling surfaces preserve it).
 */
export function Page({ children, width = "full", bleed = false, fill = false, className, ...props }: PageProps) {
  const gutter = usePageGutter();
  const isBleeding = bleed && width === "full" && (gutter?.available ?? false);
  const inset = gutter?.inset ?? false;
  return (
    <div
      {...props}
      data-slot="page"
      data-width={width}
      data-bleed={isBleeding || undefined}
      data-gutter={inset ? "inset" : "edge"}
      // The page keeps the shell padding; only edge surfaces (PageEdge, Kanban) break out of it.
      className={cn(
        "flex min-w-0 flex-col",
        fill && "min-h-0 flex-1",
        className,
      )}
    >
      <div data-slot="page-body" className={cn("flex min-w-0 flex-col gap-4", width === "narrow" && "w-full max-w-3xl self-center", fill && "min-h-0 flex-1")}>
        <PageGutterProvider available={false} inset={inset} edge={isBleeding}>{children}</PageGutterProvider>
      </div>
    </div>
  );
}

/**
 * An edge surface inside a bleeding Page — a board, split view or full-width editor —
 * that breaks out of the page padding to reach the panel edges. Nothing else does: the
 * page keeps one padding for every other child. Outside a bleeding Page it is a plain
 * wrapper. Kanban boards break out on their own; use PageInset inside for a readable pane.
 */
export function PageEdge({ children, className }: {
  /** Content that runs to the page's edges. */
  children: ReactNode; className?: string }) {
  const breakout = usePageGutter()?.edge ?? false;
  const inScope = useContext(ViewportScopeContext) !== null;
  return (
    // spacing-exception: breakout — padding cannot widen a child
    <div data-slot="page-edge" data-page-edge={breakout ? "" : undefined} className={cn("min-w-0", breakout && ["-mx-4 [--disclosure-inset:initial]", inScope ? "at-md:-mx-6" : "md:-mx-6"], className)}>
      <PageGutterProvider available={false} inset={false}>{children}</PageGutterProvider>
    </div>
  );
}

/**
 * Gives the page padding (16px, 24px from md) back inside an edge surface: a
 * readable split-view pane or a row inside a PageEdge. Adds no vertical padding.
 * Never use it as a direct child of a Page — the page already has the padding.
 */
export function PageInset({ children, className }: {
  /** Content inside the page's side padding. */
  children: ReactNode; className?: string }) {
  const wide = useViewportClass("md:px-6", "at-md:px-6");
  return <div data-slot="page-inset" className={cn("min-w-0 px-4 [--disclosure-inset:0px]", wide, className)}><PageGutterProvider available inset>{children}</PageGutterProvider></div>;
}

/**
 * The scrolling, padded area under the `PageBar` that holds every route's
 * `<Page>` — one inset (16px, 24px from md) for the whole app. Pages never add
 * their own outer padding or scroll container. Inside another PageContent it adds
 * neither: a shared layout and a route may both have one.
 */
export function PageContent({ children, className }: {
  /** The route's `Page`. */
  children: ReactNode; className?: string }) {
  const nested = usePageGutter()?.inset ?? false;
  const wide = useViewportClass("md:p-6", "at-md:p-6");
  return (
    <div
      data-slot="page-content"
      // relative: absolutely positioned descendants (visually hidden inputs) scroll with the content.
      className={cn("relative flex min-h-0 flex-1 flex-col [--disclosure-inset:0px]", !nested && ["overflow-y-auto p-4", wide], className)}
    >
      {nested ? children : <PageGutterProvider available inset>{children}</PageGutterProvider>}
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
export function PageSummary({ items, className }: {
  /** The facts, in the order they are shown. */
  items: PageSummaryItem[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <dl data-slot="page-summary" className={cn("m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-foreground-tertiary", className)}>
      {items.map((item, index) => {
        const tone = item.tone ?? "default";
        return (
          <Fragment key={item.id ?? item.label}>
            {index > 0 ? <span aria-hidden className="text-foreground-quaternary">·</span> : null}
            <div className={cn("flex items-center gap-1", tone === "danger" && "text-destructive")}>
              {item.icon}
              {/* dt before dd for assistive tech; the value still reads first. */}
              <dt className="order-last">{item.label}</dt>
              <dd className={cn("m-0 tabular-nums", VALUE_TONE[tone])}>{item.value}</dd>
            </div>
          </Fragment>
        );
      })}
    </dl>
  );
}

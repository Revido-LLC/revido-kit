"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ChevronLeft } from "lucide-react";
import { useCallback, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Breadcrumbs, type BreadcrumbItem } from "../breadcrumbs/breadcrumbs";
import { Button } from "../button/button";
import { Skeleton } from "../skeleton/skeleton";
import { Tooltip } from "../tooltip/tooltip";
import { PageCount } from "./page-header";
import { useActivePage, usePageContext } from "./page-context";

/**
 * Which bar controls survive as the bar's own container narrows (a container query, not the viewport):
 * `always` never hides; `high` hides below 22rem (320px phones); `low` hides below 40rem (phones, small tablets).
 */
export type PageBarPriority = "always" | "high" | "low";

// Literal class strings, so Tailwind finds them.
const PRIORITY_CLASS: Record<PageBarPriority, string> = {
  always: "",
  high: "@max-[22rem]/page-bar:hidden",
  low: "@max-[40rem]/page-bar:hidden",
};

/**
 * Wrap one `trailing` control to say how important it is when the bar is narrow. It adds no box (`display: contents`),
 * so spacing and tab order are unchanged; below its width the control leaves the layout instead of squeezing the
 * title. Keep the account menu and notifications `always` (the default), the search `high`, and secondary
 * shortcuts and toggles `low`. Page actions (`PageHeader`) already collapse to the compact primary and the ⋯ menu.
 */
export interface PageBarItemProps {
  /** `always` (default) never hides; `high` hides below 22rem of bar width (320px phones); `low` below 40rem (phones, small tablets). */
  priority?: PageBarPriority;
  /** Extra classes for the wrapper; it is `display: contents` until its priority hides it. */
  className?: string;
  /** The one trailing control this priority applies to. */
  children: ReactNode;
}

export function PageBarItem({ priority = "always", className, children }: PageBarItemProps) {
  return <div data-slot="page-bar-item" data-priority={priority} className={cn("contents", PRIORITY_CLASS[priority], className)}>{children}</div>;
}

export interface PageBarProps {
  /**
   * Where the page sits: ancestors first, the current page last. Usually built
   * from the route. The last item is the fallback title; a `PageHeader` title
   * replaces it (e.g. a record's name instead of "Details").
   */
  crumbs: BreadcrumbItem[];
  /** Before the title, e.g. `<SidebarTrigger />` (shown below md). */
  leading?: ReactNode;
  /**
   * The global search: a `SearchTrigger`. It leads the trailing controls, collapses to its icon with the bar (a container
   * query on the bar) and, as the most important optional control, only leaves below 22rem like `PageBarItem priority="high"`.
   */
  search?: ReactNode;
  /** After the page actions: app-wide controls (search, notifications, account). Wrap each in `PageBarItem` to hide the least important ones on narrow bars. */
  trailing?: ReactNode;
  /** Title level. Use 2–6 when embedding an app shell inside another page. Embedded bars do not add a banner landmark. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
}

/**
 * The app shell's compact top bar: breadcrumb trail ending in the page title (the
 * page's h1 by default), the page's count, the page's actions (from `PageHeader`, on
 * `md` up, where the sidebar shows) and app-wide controls on the right. Below `md` the trail
 * collapses to a back link to the parent and the title.
 * The title keeps its full text on hover and keyboard focus when truncated. The bar is always one row of the
 * `--header-height` token: the title truncates (its count stays beside it), the leading control and the trailing
 * controls never shrink, and `PageBarItem` priorities drop optional controls on narrow bars. Apps need no
 * className overrides to make it fit a phone.
 * The breadcrumb/title gutter matches PageContent: 16px, 24px from md.
 *
 * Needs a `PageProvider` above both the bar and the pages. The root carries
 * `group/page-bar`, so trailing controls can compact themselves while a page
 * has bar actions: `md:group-has-[[data-slot=page-bar-actions]:not(:empty)]/page-bar:w-(--size-step-9)`.
 */
export function PageBar({ crumbs, leading, search, trailing, headingLevel = 1, className }: PageBarProps) {
  const t = useKitMessages();
  const context = usePageContext();
  const active = useActivePage();
  const setActionsSlot = context?.setActionsSlot;
  const setTitleActionsSlot = context?.setTitleActionsSlot;
  const slotRef = useCallback((element: HTMLDivElement | null) => setActionsSlot?.(element), [setActionsSlot]);
  const titleSlotRef = useCallback((element: HTMLDivElement | null) => setTitleActionsSlot?.(element), [setTitleActionsSlot]);

  const current = crumbs.at(-1);
  const ancestors: BreadcrumbItem[] = active?.ancestors ?? crumbs.slice(0, -1);
  const parent = ancestors.at(-1);
  const parentLabel = parent ? (typeof parent.label === "string" ? parent.label : parent.textValue) : undefined;
  const title = active?.title ?? (typeof current?.label === "string" ? current.label : current?.textValue);
  const Heading = `h${headingLevel}` as const;

  return (
    // Explicit banner: app shells nest the bar inside <main>, where a <header>
    // would otherwise lose its landmark role.
    <header
      role={headingLevel === 1 ? "banner" : "none"}
      data-slot="page-bar"
      className={cn("@container/page-bar group/page-bar relative z-sticky-header shrink-0 border-b border-border-subtle bg-background", className)}
    >
      <div className="flex min-h-(--header-height) flex-nowrap items-center justify-between gap-2 px-4 py-1 md:gap-3 md:px-6">
        {/* The title block takes what is left and truncates; leading and trailing controls keep their size. */}
        <div className="flex min-w-(--size-step-16) flex-1 items-center gap-2">
          <div data-slot="page-bar-leading" className="flex shrink-0 items-center empty:hidden">{leading}</div>
          <div className="flex min-w-0 flex-1 items-center gap-1">
            {parent?.href ? (
              // Phones hide the trail; one back link to the parent replaces it (no ad-hoc "← Back to …" links in pages).
              <Button variant="ghost" size="icon-sm" href={parent.href} aria-label={t("Back to {label}", { label: parentLabel ?? t("previous page") })} className="md:hidden">
                <ChevronLeft />
              </Button>
            ) : null}
            {ancestors.length > 0 ? (
              <>
                <Breadcrumbs items={ancestors} endsAtCurrent={false} className="hidden md:block" aria-label={t("Breadcrumb")} />
              </>
            ) : null}
            {active?.isLoading ? (
              // The page's data is loading: a title-shaped skeleton, announced once as loading.
              <Heading aria-current="page" aria-busy="true" data-slot="page-bar-title-skeleton" className="flex min-w-0 items-center text-body font-medium text-foreground">
                <span className="sr-only">{t("Loading")}</span>
                <Skeleton className="h-(--size-step-3-5) w-(--size-step-32) max-w-full" />
              </Heading>
            ) : title ? (
              <div data-slot="page-bar-title-block" className={cn("flex min-w-0 items-center gap-2", active?.accessoryPlacement === "inline" ? "flex-1 flex-nowrap" : active?.accessory ? "@max-[40rem]/page-bar:flex-col @max-[40rem]/page-bar:items-start @max-[40rem]/page-bar:gap-0.5" : "")}>
                {active?.accessoryPlacement === "inline" ? (
                  <>
                    <Tooltip content={title}><Heading aria-current="page" title={title} className="min-w-0 shrink truncate text-body font-medium text-foreground">
                      {title}
                    </Heading></Tooltip>
                    {active.count !== undefined || active.accessory ? <div data-slot="page-bar-accessory" className="flex shrink-0 flex-nowrap items-center gap-2 whitespace-nowrap">
                      {active.count !== undefined ? <PageCount count={active.count} title={active.title} /> : null}
                      {active.accessory}
                    </div> : null}
                  </>
                ) : (
                  <>
                    {/* The count is part of the title row: it stays beside the title at every width and only the title truncates. */}
                    <div data-slot="page-bar-title-row" className="flex min-w-0 items-center gap-2">
                      <Tooltip content={title}><Heading aria-current="page" title={title} className="min-w-0 truncate text-body font-medium text-foreground">
                        {title}
                      </Heading></Tooltip>
                      {active?.count !== undefined ? <span data-slot="page-bar-count" className="shrink-0"><PageCount count={active.count} title={active.title} /></span> : null}
                    </div>
                    {active?.accessory ? <div data-slot="page-bar-accessory" className="flex min-w-0 flex-wrap items-center gap-2">{active.accessory}</div> : null}
                  </>
                )}
              </div>
            ) : null}
          </div>
        </div>
        <div data-slot="page-bar-end" className="flex shrink-0 items-center gap-2">
          <div
            ref={slotRef}
            data-slot="page-bar-actions"
            className="hidden min-w-0 items-center gap-2 overflow-x-auto [scrollbar-width:none] scroll-fade-x empty:hidden md:flex md:border-e md:border-border-subtle md:pe-3 [&::-webkit-scrollbar]:hidden"
          />
          {search ? <PageBarItem priority="high">{search}</PageBarItem> : null}
          {trailing}
          {/* Compact page actions follow app controls, so the one ⋯ is at the far end on phones. */}
          <div ref={titleSlotRef} data-slot="page-bar-title-actions" className="flex shrink-0 items-center gap-0.5 empty:hidden md:hidden" />
        </div>
      </div>
    </header>
  );
}

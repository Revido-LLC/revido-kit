"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ChevronLeft } from "lucide-react";
import { useCallback, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Breadcrumbs, type BreadcrumbItem } from "../breadcrumbs/breadcrumbs";
import { Button } from "../button/button";
import { Tooltip } from "../tooltip/tooltip";
import { PageCount } from "./page-header";
import { useActivePage, usePageContext } from "./page-context";

export interface PageBarProps {
  /**
   * Where the page sits: ancestors first, the current page last. Usually built
   * from the route. The last item is the fallback title; a `PageHeader` title
   * replaces it (e.g. a record's name instead of "Details").
   */
  crumbs: BreadcrumbItem[];
  /** Before the title, e.g. `<SidebarTrigger />` (shown below md). */
  leading?: ReactNode;
  /** After the page actions: app-wide controls (search, notifications, account). */
  trailing?: ReactNode;
  className?: string;
}

/**
 * The app shell's 44px top bar: breadcrumb trail ending in the page title (the
 * page's only h1), the page's count, the page's actions (from `PageHeader`, on
 * `md` up, where the sidebar shows) and app-wide controls on the right. Below `md` the trail
 * collapses to a back link to the parent and the title.
 * The title keeps its full text on hover and keyboard focus when truncated.
 * The breadcrumb/title gutter matches PageContent: 16px, 24px from md.
 *
 * Needs a `PageProvider` above both the bar and the pages. The root carries
 * `group/page-bar`, so trailing controls can compact themselves while a page
 * has bar actions: `md:group-has-[[data-slot=page-bar-actions]:not(:empty)]/page-bar:w-9`.
 */
export function PageBar({ crumbs, leading, trailing, className }: PageBarProps) {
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

  return (
    // Explicit banner: app shells nest the bar inside <main>, where a <header>
    // would otherwise lose its landmark role.
    <header
      role="banner"
      data-slot="page-bar"
      className={cn("group/page-bar relative z-30 h-(--header-height) shrink-0 border-b border-border-subtle bg-background", className)}
    >
      <div className="flex h-full items-center justify-between gap-3 px-4 md:px-6">
        {/* The title keeps at least min-w-32; only the page actions shrink (they scroll). */}
        <div className="flex min-w-32 flex-1 items-center gap-2">
          {leading}
          <div className="flex min-w-0 flex-1 items-center gap-1">
            {parent?.href ? (
              // Phones hide the trail; one back link to the parent replaces it (no ad-hoc "← Back to …" links in pages).
              <Button variant="ghost" size="icon-sm" href={parent.href} aria-label={t("Back to {label}", { label: parentLabel ?? t("previous page") })} className="-ml-1 md:hidden">
                <ChevronLeft />
              </Button>
            ) : null}
            {ancestors.length > 0 ? (
              <>
                <Breadcrumbs items={ancestors} endsAtCurrent={false} className="hidden md:block" aria-label={t("Breadcrumb")} />
              </>
            ) : null}
            {title ? (
              <div className="flex min-w-0 items-center gap-2">
                <Tooltip content={title}><h1 aria-current="page" title={title} className="truncate text-body font-medium text-foreground">
                  {title}
                </h1></Tooltip>
                {active?.count !== undefined ? <PageCount count={active.count} title={active.title} /> : null}
                {active?.accessory}
                {/* Below md (no sidebar): the primary action as "+" and the others in a ⋯ menu — no extra row. */}
                <div ref={titleSlotRef} data-slot="page-bar-title-actions" className="flex shrink-0 items-center gap-0.5 empty:hidden md:hidden" />
              </div>
            ) : null}
          </div>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <div
            ref={slotRef}
            data-slot="page-bar-actions"
            className="hidden min-w-0 items-center gap-2 overflow-x-auto [scrollbar-width:none] scroll-fade-x empty:hidden md:flex md:border-r md:border-border-subtle md:pr-3 [&::-webkit-scrollbar]:hidden"
          />
          {trailing}
        </div>
      </div>
    </header>
  );
}

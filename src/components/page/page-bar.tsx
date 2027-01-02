"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ChevronLeft } from "lucide-react";
import { useCallback, useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Breadcrumbs, type BreadcrumbItem } from "../breadcrumbs/breadcrumbs";
import { Button } from "../button/button";
import { Tooltip } from "../tooltip/tooltip";
import { PageCount } from "./page-header";
import { useActivePage, usePageContext } from "./page-context";

/** Type of the page bar title and its ancestor trail. */
export type PageBarTitleSize = "default" | "medium" | "large";

/** The heading type for each `titleSize`; the one place a title style lives. */
const PAGE_BAR_TITLE_TYPE: Record<PageBarTitleSize, string> = {
  default: "text-body font-medium",
  medium: "text-base font-semibold",
  large: "text-xl font-semibold",
};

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
  /** Title level. Use 2–6 when embedding an app shell inside another page. Embedded bars do not add a banner landmark; the page's own bar is one when it stands outside `<main>`. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * Type of the page title and of the ancestor trail before it, as one line.
   * `default` is the compact 13px bar title; `large` is the 20px page-title size (as
   * PageHeader's h1) for apps whose bar is the page's only visible title; `medium`
   * is 16px, for such a bar where the title shares its row with other controls.
   */
  titleSize?: PageBarTitleSize;
  className?: string;
}

/**
 * The app shell's compact top bar: breadcrumb trail ending in the page title (the
 * page's h1 by default), the page's count, the page's actions (from `PageHeader`, on
 * `md` up, where the sidebar shows) and app-wide controls on the right. Below `md` the trail
 * collapses to a back link to the parent and the title.
 * The title keeps its full text on hover and keyboard focus when truncated.
 * The breadcrumb/title gutter matches PageContent: 16px, 24px from md. On phones the controls stand closer together and
 * to the edge, so more of the title fits.
 *
 * In an app shown in a part of a page, put a `KitViewportScope` around it: `md` is then the width of that part.
 *
 * Needs a `PageProvider` above both the bar and the pages. The root carries
 * `group/page-bar` and, while its actions slot has anything in it, `data-has-actions`, so trailing controls can compact
 * themselves with an `md:group-data-has-actions/page-bar:` class (below `md` the actions are not in the bar).
 * It looks at the slot itself, so actions an app portals into `[data-slot=page-bar-actions]` count too.
 * Do not ask for the same with `:has()` on the bar: a browser then styles the whole page again for every
 * small change on it.
 */
export function PageBar({ crumbs, leading, trailing, headingLevel = 1, titleSize = "default", className }: PageBarProps) {
  const t = useKitMessages();
  const context = usePageContext();
  const active = useActivePage();
  const setActionsSlot = context?.setActionsSlot;
  const setTitleActionsSlot = context?.setTitleActionsSlot;
  const barRef = useRef<HTMLElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const slotRef = useCallback((element: HTMLDivElement | null) => { actionsRef.current = element; setActionsSlot?.(element); }, [setActionsSlot]);
  // Set on the element, not through React: the page fills the slot in its own render, and this follows before it is drawn.
  useLayoutEffect(() => {
    const [bar, slot] = [barRef.current, actionsRef.current];
    if (!bar || !slot) return;
    const follow = () => { bar.toggleAttribute("data-has-actions", slot.childElementCount > 0); };
    follow();
    const observer = new MutationObserver(follow);
    observer.observe(slot, { childList: true });
    return () => observer.disconnect();
  }, []);
  const titleSlotRef = useCallback((element: HTMLDivElement | null) => setTitleActionsSlot?.(element), [setTitleActionsSlot]);

  const current = crumbs.at(-1);
  const ancestors: BreadcrumbItem[] = active?.ancestors ?? crumbs.slice(0, -1);
  const parent = ancestors.at(-1);
  const parentLabel = parent ? (typeof parent.label === "string" ? parent.label : parent.textValue) : undefined;
  const title = active?.title ?? (typeof current?.label === "string" ? current.label : current?.textValue);
  const Heading = `h${headingLevel}` as const;

  return (
    // No role of its own: above <main> a <header> is the page's banner, and inside <main> it is not, as a banner may not
    // be part of another landmark.
    <header
      ref={barRef}
      role={headingLevel === 1 ? undefined : "none"}
      data-slot="page-bar"
      data-title-size={titleSize}
      className={cn("@container/page-bar group/page-bar relative z-sticky-header shrink-0 border-b border-border-subtle bg-background", className)}
    >
      {/* The title and the controls are each as high as a bar of one row is inside. So one row keeps the height of the bar,
          and two rows have room above, between and below. */}
      <div className="flex min-h-(--header-height) flex-wrap items-center justify-end gap-x-1 ps-4 pe-2 py-1 pointer-coarse:gap-y-1 at-md:gap-x-3 at-md:px-6">
        {/* The title gives way first, down to min-w-(--size-step-32). Then the controls take a row of their own. */}
        <div className="flex min-h-[calc(var(--header-height)-var(--size-step-2))] min-w-(--size-step-32) flex-1 items-center gap-2">
          {leading}
          <div className="flex min-w-0 flex-1 items-center gap-1">
            {parent?.href ? (
              // Phones hide the trail; one back link to the parent replaces it (no ad-hoc "← Back to …" links in pages).
              <Button variant="ghost" size="icon-sm" href={parent.href} aria-label={t("Back to {label}", { label: parentLabel ?? t("previous page") })} className="at-md:hidden">
                <ChevronLeft aria-hidden className="rtl:rotate-180" />
              </Button>
            ) : null}
            {ancestors.length > 0 ? (
              <>
                <Breadcrumbs items={ancestors} endsAtCurrent={false} size={titleSize} className="hidden at-md:block" aria-label={t("Breadcrumb")} />
              </>
            ) : null}
            {title ? (
              <div data-slot="page-bar-title-block" className="flex min-w-0 flex-1 flex-nowrap items-center gap-1 at-md:gap-2">
                <Tooltip content={title}><Heading aria-current="page" title={title} className={cn("m-0 min-w-0 shrink max-w-full truncate text-foreground", PAGE_BAR_TITLE_TYPE[titleSize])}>
                  {title}
                </Heading></Tooltip>
                {/* The title gives way first. What is still too long is cut off at the buttons, never over them. */}
                {active?.count !== undefined || active?.accessory ? <div data-slot="page-bar-accessory" className="flex max-w-[calc(100%_-_var(--size-step-2))] min-w-0 shrink-0 flex-nowrap overflow-x-clip [overflow-clip-margin:0.25rem] items-center gap-2 whitespace-nowrap">
                  {active?.count !== undefined ? <PageCount count={active.count} title={active.title} /> : null}
                  {active?.accessory}
                </div> : null}
              </div>
            ) : null}
          </div>
        </div>
        <div className="flex min-h-[calc(var(--header-height)-var(--size-step-2))] min-w-0 items-center gap-1 at-md:gap-2">
          <div
            ref={slotRef}
            data-slot="page-bar-actions"
            className="hidden min-w-0 flex-wrap items-center justify-end gap-2 empty:hidden at-md:flex at-md:border-e at-md:border-border-subtle at-md:pe-3"
          />
          {trailing}
          {/* Compact page actions follow app controls, so the one ⋯ is at the far end on phones. */}
          <div ref={titleSlotRef} data-slot="page-bar-title-actions" className="flex shrink-0 items-center gap-0.5 empty:hidden at-md:hidden" />
        </div>
      </div>
    </header>
  );
}

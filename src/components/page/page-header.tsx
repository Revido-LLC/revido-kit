"use client";

import { Children, useId, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "../../lib/cn";
import { Badge } from "../badge/badge";
import {
  useActivePage,
  useIsDesktopBar,
  useMounted,
  usePageContext,
  usePageRegistration,
  type PageRegistration,
} from "./page-context";

/** A list page's item count after its title — the same badge on every page. */
export function PageCount({ count, title }: { count: number; title: string }) {
  return (
    <Badge size="sm" tone="neutral" aria-label={`${count} ${title.toLowerCase()}`} className="min-w-5 justify-center tabular-nums">
      {count}
    </Badge>
  );
}

/**
 * Names the page in the `PageBar` (title, count, accessory, ancestors) and
 * renders nothing — for record pages whose body shows its own record heading
 * (an editable title, a hero). Outside a PageProvider it does nothing.
 */
export function PageTitle({ title, count, accessory, ancestors }: Omit<PageRegistration, "id">) {
  const id = useId();
  usePageRegistration({ id, title, count, accessory, ancestors });
  return null;
}

export interface PageHeaderProps {
  /** The page title. Inside a `PageBar` it becomes the bar's h1 (last breadcrumb). */
  title: string;
  /** Item count of a list page — the standard count badge after the title. Never repeat it in the body. */
  count?: number;
  /** Small extra after the title (status badge, star). Keep it short. */
  accessory?: ReactNode;
  /**
   * The trail before the title when the route can't name it (folders, parent
   * records): replaces the PageBar's route-derived ancestors.
   */
  ancestors?: Array<{ label: string; href?: string }>;
  /**
   * One line under the title — only shown without a PageBar (standalone
   * header). Inside an app shell the bar has no description line: put
   * essential context in the page body.
   */
  description?: ReactNode;
  /**
   * Page actions — the things you *do* on this page ("Export", "New deal").
   * Primary action last (rightmost). View switches and filters belong in the
   * `ViewToolbar`, not here.
   */
  children?: ReactNode;
  className?: string;
}

/**
 * Declares the page: its title, count and page actions.
 *
 * Inside a `PageProvider` + `PageBar` shell it renders nothing of its own on
 * desktop — the title becomes the bar's h1 and the actions move to the right
 * of the bar (from `lg`); below `lg` the actions stay as one right-aligned row
 * at the top of the page (height reserved, no shift after hydration). The
 * innermost PageHeader wins (a layout's header under a page's header).
 *
 * Without a PageProvider (simple apps, client portals) it renders a classic
 * header: h1 + count on the left, actions on the right.
 */
export function PageHeader({ title, count, accessory, ancestors, description, children, className }: PageHeaderProps) {
  const id = useId();
  const context = usePageContext();
  usePageRegistration({ id, title, count, accessory, ancestors });
  const active = useActivePage();
  const mounted = useMounted();
  const isDesktop = useIsDesktopBar();
  const hasActions = Children.toArray(children).length > 0;

  if (context) {
    const isTop = active?.id === id;
    if (!hasActions || (mounted && !isTop)) return null;
    if (mounted && isDesktop && context.actionsSlot) return createPortal(children, context.actionsSlot);
    return (
      <div
        data-slot="page-header-actions"
        className={cn(
          "flex min-h-control-compact items-center justify-end gap-2 overflow-x-auto [scrollbar-width:none] scroll-fade-x lg:hidden [&::-webkit-scrollbar]:hidden",
          className,
        )}
      >
        {mounted && !isDesktop ? children : null}
      </div>
    );
  }

  return (
    <div data-slot="page-header" className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", className)}>
      <div className="min-w-0">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h1 className="break-words text-xl font-semibold text-foreground">{title}</h1>
          {count !== undefined ? <PageCount count={count} title={title} /> : null}
          {accessory}
        </div>
        {description ? <p className="mt-1 text-body text-foreground-secondary">{description}</p> : null}
      </div>
      {hasActions ? (
        <div className="flex shrink-0 items-center gap-2 overflow-x-auto [scrollbar-width:none] scroll-fade-x sm:justify-end [&::-webkit-scrollbar]:hidden">
          {children}
        </div>
      ) : null}
    </div>
  );
}

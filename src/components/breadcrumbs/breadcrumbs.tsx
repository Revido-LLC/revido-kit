"use client";

import { ChevronRight, Ellipsis } from "lucide-react";
import type { ReactNode } from "react";
import {
  Breadcrumb as AriaBreadcrumb,
  Breadcrumbs as AriaBreadcrumbs,
  Button as AriaButton,
  Link as AriaLink,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";

export interface BreadcrumbItem {
  /** Stable key; defaults to `href`, then the position. */
  id?: string;
  label: ReactNode;
  /** Plain-text label for the overflow menu and type-ahead when `label` isn't a string. */
  textValue?: string;
  /** Omit on the current page (the last item). */
  href?: string;
  /** Act in place, e.g. open a parent record in the same drawer. Used only without href. */
  onAction?: () => void;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  /**
   * Most items shown before the middle collapses into a "…" menu. Default 4:
   * with more, it shows the first item, "…", and the last two.
   */
  maxItems?: number;
  /** Accessible name of the navigation landmark. Default "Breadcrumbs". */
  "aria-label"?: string;
  className?: string;
}

type Entry =
  | { kind: "item"; id: string; item: BreadcrumbItem }
  | { kind: "overflow"; id: string; items: Array<BreadcrumbItem & { id: string }> };

function keyOf(item: BreadcrumbItem, index: number) {
  return item.id ?? item.href ?? `crumb-${index}`;
}

function textOf(item: BreadcrumbItem) {
  return item.textValue ?? (typeof item.label === "string" ? item.label : "");
}

/**
 * Where the current page sits in the hierarchy, for the 44px page top bar:
 * ancestors are links (tertiary, foreground on hover), the last item is the
 * current page. Long trails collapse their middle into a "…" menu.
 *
 * Navigates through the Kit router (RouterProvider), or acts in place through
 * an item's onAction when it has no href. Not for steps in a flow
 * (use a stepper) or sibling views (use `Tabs`).
 */
export function Breadcrumbs({ items, maxItems = 4, className, "aria-label": ariaLabel = "Breadcrumbs" }: BreadcrumbsProps) {
  const keyed = items.map((item, index) => ({ ...item, id: keyOf(item, index) }));
  const entries: Entry[] =
    keyed.length > maxItems && keyed.length > 3
      ? [
          { kind: "item", id: keyed[0]!.id, item: keyed[0]! },
          { kind: "overflow", id: "__overflow", items: keyed.slice(1, -2) },
          ...keyed.slice(-2).map((item): Entry => ({ kind: "item", id: item.id, item })),
        ]
      : keyed.map((item): Entry => ({ kind: "item", id: item.id, item }));

  return (
    <nav aria-label={ariaLabel} data-slot="breadcrumbs" className={cn("min-w-0", className)}>
      <AriaBreadcrumbs items={entries} className="flex min-w-0 items-center gap-1 text-body">
        {(entry) => (
          <AriaBreadcrumb id={entry.id} className="group flex min-w-0 items-center gap-1">
            {entry.kind === "overflow" ? (
              <MenuTrigger>
                <AriaButton
                  aria-label="Show hidden breadcrumbs"
                  className={cn(
                    "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-foreground-tertiary outline-none",
                    "hover:bg-background-hover hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/35",
                  )}
                >
                  <Ellipsis className="size-4" />
                </AriaButton>
                <Menu items={entry.items}>
                  {(item) => (
                    <MenuItem id={item.id} href={item.href} onAction={item.href ? undefined : item.onAction} textValue={textOf(item)}>
                      {item.label}
                    </MenuItem>
                  )}
                </Menu>
              </MenuTrigger>
            ) : (
              <AriaLink
                href={entry.item.href}
                onPress={entry.item.href ? undefined : entry.item.onAction}
                // RAC Link supplies role="link" for a missing href. Its render
                // API preserves press/focus handling while announcing an action.
                render={!entry.item.href && entry.item.onAction ? (domProps) => <span {...domProps} role="button" /> : undefined}
                className={cn(
                  "cursor-pointer truncate rounded-sm text-foreground-tertiary outline-none",
                  "hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/35",
                  "current:font-medium current:text-foreground",
                )}
              >
                {entry.item.label}
              </AriaLink>
            )}
            <ChevronRight aria-hidden className="size-3.5 shrink-0 text-foreground-quaternary group-last:hidden" />
          </AriaBreadcrumb>
        )}
      </AriaBreadcrumbs>
    </nav>
  );
}

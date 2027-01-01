"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";
import { useContext, useRef, type ReactNode } from "react";
import {
  Breadcrumb as AriaBreadcrumb,
  Breadcrumbs as AriaBreadcrumbs,
  Button as AriaButton,
  Link as AriaLink,
} from "react-aria-components";
import { BreadcrumbCurrentActionContext, BreadcrumbParentContext } from "../../lib/breadcrumb-context";
import { cn } from "../../lib/cn";
import { touchTargetBlock } from "../../lib/control-styles";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { useFittedTail } from "./use-fitted-tail";

export interface BreadcrumbItem {
  /** Stable key; defaults to `href`, then the position. */
  id?: string;
  /** Name of the level. Text that does not fit ends in an ellipsis; an element cuts its own text. */
  label: ReactNode;
  /** Plain-text label for the overflow menu and type-ahead when `label` isn't a string. */
  textValue?: string;
  /** Omit on the current page (the last item). */
  href?: string;
  /** Act in place, e.g. open a parent record in the same drawer. Used only without href. */
  onAction?: () => void;
}

/** Type of a breadcrumb trail: `default` is the compact 13px bar text, `medium` and `large` match a page title of that size. */
export type BreadcrumbsSize = "default" | "medium" | "large";

export interface BreadcrumbsProps {
  /** The trail, from the top level to the current page. */
  items: BreadcrumbItem[];
  /**
   * Most items shown before the middle collapses into a "…" menu. Default 4:
   * with more, it shows the first item, "…", and the last two.
   */
  maxItems?: number;
  /** Accessible name of the navigation landmark. Default "Breadcrumbs". */
  "aria-label"?: string;
  /**
   * The last item is the current page (default). Pass false when the trail
   * holds only ancestors and the page renders its own title (PageBar): every
   * item stays a link and a chevron follows the last one.
   */
  endsAtCurrent?: boolean;
  /** Type of the trail. `medium` and `large` match a page title of that size (PageBar `titleSize`). Default `"default"`. */
  size?: BreadcrumbsSize;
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
 * ancestors are ghost-button links (hover and press backgrounds), the last item is the
 * current page. Long trails collapse their middle into a "…" menu.
 *
 * Navigates through the Kit router (RouterProvider), or acts in place through
 * an item's onAction when it has no href. Not for steps in a flow
 * (use a stepper) or sibling views (use `Tabs`).
 */
/** Ghost-button crumb: hover and press backgrounds like a ghost button; the current page stays plain. */
const CRUMB = cn(
  // The label cuts its own text; the crumb cuts only sideways, or it would cut the area to press above and below it too.
  "relative inline-flex min-w-0 cursor-pointer items-center overflow-x-clip whitespace-nowrap rounded-button text-foreground-tertiary outline-none",
  touchTargetBlock,
  "transition-[background-color,color] duration-(--duration-fast) ease-standard",
  "hover:bg-background-hover hover:text-foreground pressed:bg-background-active pressed:text-foreground",
  "focus-visible:ring-2 focus-visible:ring-ring",
  "current:pointer-events-none current:font-medium current:text-foreground",
);

const SEPARATOR = "shrink-0 text-foreground-quaternary";

/**
 * Everything that changes with `size`, in one place. `breakout` keeps the text of the first crumb on the edge of the page,
 * so only its fill for hover, press and focus sticks out; `overflowBreakout` does it for a trail that starts with "…".
 */
const SIZES: Record<BreadcrumbsSize, { breakout: string; overflowBreakout: string; list: string; crumb: string; separator: string; overflow: string; ellipsis: string }> = {
  default: {
    breakout:
      // position-exception: the fill of the first crumb sticks out of the page edge
      "-start-1.5",
    overflowBreakout:
      // position-exception: the fill of the first crumb sticks out of the page edge
      "-start-1",
    list: "text-body",
    crumb: "h-(--size-step-6) px-1.5",
    separator: "size-(--size-step-3-5)",
    overflow: "size-(--size-step-6)",
    ellipsis: "size-(--size-step-4)",
  },
  medium: {
    breakout:
      // position-exception: the fill of the first crumb sticks out of the page edge
      "-start-1.5",
    overflowBreakout:
      // position-exception: the fill of the first crumb sticks out of the page edge
      "-start-1.5",
    list: "text-base font-semibold",
    crumb: "h-(--size-step-7) px-1.5",
    separator: "size-(--size-step-4)",
    overflow: "size-(--size-step-7)",
    ellipsis: "size-(--size-step-4)",
  },
  large: {
    breakout:
      // position-exception: the fill of the first crumb sticks out of the page edge
      "-start-2",
    overflowBreakout:
      // position-exception: the fill of the first crumb sticks out of the page edge
      "-start-1.5",
    list: "text-xl font-semibold",
    crumb: "h-(--size-step-8) px-2",
    separator: "size-(--size-step-5)",
    overflow: "size-(--size-step-8)",
    ellipsis: "size-(--size-step-5)",
  },
};

export function Breadcrumbs({ items, maxItems = 4, className, "aria-label": ariaLabelMessageOverride, endsAtCurrent = true, size = "default" }: BreadcrumbsProps) {
  const t = useKitMessages();
  const sizes = SIZES[size];
  const ariaLabel = ariaLabelMessageOverride === undefined ? t("Breadcrumbs") : ariaLabelMessageOverride;
  const currentAction = useContext(BreadcrumbCurrentActionContext);
  const parentOnly = useContext(BreadcrumbParentContext);
  const keyed = items.map((item, index) => ({ ...item, id: keyOf(item, index) }));
  const navRef = useRef<HTMLElement>(null);
  const counted: Entry[] =
    keyed.length > maxItems && keyed.length > 3
      ? [
          { kind: "item", id: keyed[0]!.id, item: keyed[0]! },
          { kind: "overflow", id: "__overflow", items: keyed.slice(1, -2) },
          ...keyed.slice(-2).map((item): Entry => ({ kind: "item", id: item.id, item })),
        ]
      : keyed.map((item): Entry => ({ kind: "item", id: item.id, item }));

  // Where the trail has to fit a box, ancestors that do not fit go into the menu too, so what stays is readable.
  const tail = useFittedTail(navRef, counted.map((entry) => entry.kind === "item" ? `${entry.id}:${textOf(entry.item)}` : entry.id), counted.length - 1 - counted.findIndex((entry) => entry.kind === "overflow"), size);
  const entries: Entry[] = tail === null
    ? counted
    : [
        { kind: "overflow", id: "__overflow", items: keyed.slice(0, -tail) },
        ...keyed.slice(-tail).map((item): Entry => ({ kind: "item", id: item.id, item })),
      ];

  const renderEntry = (entry: Entry) =>
    entry.kind === "overflow" ? (
      <MenuTrigger>
        <AriaButton aria-label={t("Show hidden breadcrumbs")} className={cn(CRUMB, sizes.overflow, "shrink-0 justify-center px-0")}>
          <Ellipsis className={sizes.ellipsis} />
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
        className={cn(CRUMB, sizes.crumb)}
      >
        {/* The link is a flex box, where text of its own is cut without an ellipsis. */}
        {typeof entry.item.label === "string" ? <span className="min-w-0 truncate">{entry.item.label}</span> : entry.item.label}
      </AriaLink>
    );

  if (parentOnly) {
    const parent = keyed.slice(0, endsAtCurrent ? -1 : undefined).filter((item) => item.href || item.onAction).at(-1);
    return parent ? (
      <nav aria-label={ariaLabel} data-slot="breadcrumbs" data-size={size} className={cn("flex min-w-0 text-body", className)}>
        <AriaLink
          href={parent.href}
          onPress={parent.href ? undefined : parent.onAction}
          render={!parent.href ? (domProps) => <span {...domProps} role="button" /> : undefined}
          className={cn(CRUMB, "h-(--size-step-8) gap-0.5 font-medium text-foreground-secondary", parentOnly === "back" ? "ps-0 pe-1.5" : "px-1.5")}
        >
          {parentOnly === "back" ? <ChevronLeft aria-hidden className="size-(--size-step-4-5) shrink-0 rtl:rotate-180" /> : null}
          <span data-slot="breadcrumb-parent" title={textOf(parent) || undefined} className="min-w-0 truncate">{parent.label}</span>
        </AriaLink>
      </nav>
    ) : null;
  }

  return (
    <nav ref={navRef} aria-label={ariaLabel} data-slot="breadcrumbs" data-size={size} className={cn("relative min-w-0", entries[0]?.kind === "overflow" ? sizes.overflowBreakout : sizes.breakout, className)}>
      {endsAtCurrent ? (
        <AriaBreadcrumbs items={entries} className={cn("flex min-w-0 items-center gap-0.5", sizes.list)}>
          {(entry) => (
            <AriaBreadcrumb id={entry.id} className="group flex min-w-0 items-center gap-0.5">
              <span title={entry.kind === "item" ? textOf(entry.item) || undefined : undefined} className="inline-flex min-w-0 items-center gap-0.5">
                {renderEntry(entry)}
                {entry === entries.at(-1) ? currentAction : null}
              </span>
              <ChevronRight aria-hidden className={cn(SEPARATOR, sizes.separator, "rtl:rotate-180 group-last:hidden")} />
            </AriaBreadcrumb>
          )}
        </AriaBreadcrumbs>
      ) : (
        // Ancestors only: no item is the current page, so RAC's last-is-current rule doesn't apply.
        <ol className={cn("m-0 flex min-w-0 items-center gap-0.5", sizes.list)}>
          {entries.map((entry) => (
            <li key={entry.id} className="flex min-w-0 items-center gap-0.5">
              {renderEntry(entry)}
              {entry === entries.at(-1) ? currentAction : null}
              <ChevronRight aria-hidden className={cn(SEPARATOR, sizes.separator, "rtl:rotate-180")} />
            </li>
          ))}
        </ol>
      )}
    </nav>
  );
}

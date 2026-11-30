"use client";

import { Children, Fragment, isValidElement, type ComponentProps, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";

// The package builds without Node types. Consumer bundlers replace `process.env.NODE_ENV`.
declare const process: { env: { NODE_ENV?: string } };

/** How an ActionRow treats a container too narrow for the actions side by side. */
export type ActionRowStack = "auto" | "never";

export interface ActionRowProps extends ComponentProps<"div"> {
  /**
   * Leading helper text at the inline start: a hint, a validation message or "Saved 2 minutes ago".
   * It takes the free space and wraps above the actions when there is no room.
   */
  helper?: ReactNode;
  /**
   * `auto` (default): below 20rem of container width the actions stack full width, in source order
   * (primary last, at the bottom). `never` keeps one wrapping end-aligned row and adds no query
   * container, so the row never depends on its parent's width (use it in shrink-to-fit parents).
   * @default "auto"
   */
  stack?: ActionRowStack;
}

const RANK_PRIMARY = 2;
const RANK_DANGER = 1;

function flatten(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment ? flatten(child.props.children) : [child],
  );
}

/** primary (2) goes last, a destructive action (1) before it; everything else keeps its place. */
function rank(node: ReactNode): number {
  if (!isValidElement<{ variant?: unknown }>(node)) return 0;
  const variant = typeof node.props.variant === "string" ? node.props.variant : node.type === Button ? "primary" : undefined;
  return variant === "primary" ? RANK_PRIMARY : variant === "danger" ? RANK_DANGER : 0;
}

const warned = new Set<string>();
function warnOnce(message: string) {
  if (typeof process === "undefined" || process.env.NODE_ENV === "production" || warned.has(message)) return;
  warned.add(message);
  console.warn(message);
}

/**
 * The visual order of an action row: quiet actions first, a destructive action next, the single
 * primary action last. Only direct Button elements (and any element with a `variant` prop) are ranked;
 * other children keep their place. Exported for tests and for apps that build their own footers.
 */
export function orderActions(children: ReactNode): ReactNode[] {
  const nodes = flatten(children);
  const sorted = nodes.map((node, index) => ({ node, index, rank: rank(node) })).sort((a, b) => a.rank - b.rank || a.index - b.index);
  if (sorted.some((entry, index) => entry.index !== index)) {
    warnOnce("ActionRow: the primary action must come last (rightmost). It was reordered; move the primary Button to the end of the children.");
  }
  if (nodes.filter((node) => rank(node) === RANK_PRIMARY).length > 1) {
    warnOnce("ActionRow: more than one primary Button. Keep one primary action and make the others secondary.");
  }
  return sorted.map((entry) => entry.node);
}

/**
 * The one place a group of action buttons is laid out: end-aligned (right in left-to-right pages),
 * wrapping, the primary action last. Use it for form, dialog, card and page-section actions instead of
 * a hand-rolled `<div className="flex gap-2">`. It reorders direct Buttons so the primary comes last
 * and warns in development when the source order was wrong. A `helper` sits at the start.
 *
 * `CardFooter`, `DialogFooter` (and so `SheetFooter`, `PeekFooter` and `AlertDialog`) are action rows.
 * Not for toolbars of equal controls (use `Toolbar`), a segmented choice (`SegmentedControl`) or row
 * actions in a table (use the DataTable `actions` column).
 *
 * Stacking is a container query, so the row adapts to its own width, not the viewport. It stacks
 * full width below 20rem; `stack="never"` opts out.
 */
export function ActionRow({ helper, stack = "auto", className, children, role, "aria-label": ariaLabel, ...props }: ActionRowProps) {
  const ordered = orderActions(children);
  const stacks = stack === "auto";
  const actionsClass = cn(
    "flex flex-wrap items-center justify-end gap-2",
    stacks && "@max-xs/action-row:flex-col @max-xs/action-row:items-stretch @max-xs/action-row:[&>[data-slot=button]]:w-full",
  );
  const rootProps = { "data-slot": "action-row", "data-stack": stack, role: role ?? (ariaLabel ? "group" : undefined), "aria-label": ariaLabel };
  // No helper and no query container: the root itself is the row, so the DOM stays as flat as a hand-written one.
  if (!helper && !stacks) return <div {...rootProps} className={cn(actionsClass, "min-w-0", className)} {...props}>{ordered}</div>;
  return (
    <div {...rootProps} className={cn("min-w-0", stacks && "@container/action-row", className)} {...props}>
      {helper ? (
        <div data-slot="action-row-body" className={cn("flex flex-wrap items-center justify-end gap-x-4 gap-y-2", stacks && "@max-xs/action-row:flex-col @max-xs/action-row:items-stretch")}>
          <div data-slot="action-row-helper" className="min-w-0 flex-1 basis-48 text-xs text-foreground-tertiary">{helper}</div>
          <div data-slot="action-row-actions" className={actionsClass}>{ordered}</div>
        </div>
      ) : (
        <div data-slot="action-row-body" className={actionsClass}>{ordered}</div>
      )}
    </div>
  );
}

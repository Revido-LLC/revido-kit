"use client";

import { MoreHorizontal, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { Menu, MenuTrigger } from "../menu/menu";

/** CSS variable the open bar writes on the document root: the height it covers, with the room around it. */
export const BULK_ACTION_BAR_HEIGHT_VAR = "--bulk-action-bar-height";

/** How long the bar stays mounted while it leaves: `--duration-base`. */
const EXIT_MS = 180;

/**
 * Style for the scroll container above a `BulkActionBar`: reserves the bar's
 * height as bottom padding while it is open, so the last row and the pager are
 * never covered. It is `0` while the bar is closed.
 */
export function useBulkActionBarInset(): CSSProperties {
  return { paddingBlockEnd: `var(${BULK_ACTION_BAR_HEIGHT_VAR}, 0)` };
}

export interface BulkActionBarProps {
  ref?: Ref<HTMLDivElement>;
  /** Number of selected rows. The bar is open while this is above 0, unless `isOpen` says otherwise. */
  count: number;
  /** Clears the selection. */
  onClear: () => void;
  /** The visible actions: `Button`s. Keep to two or three; put the rest in `overflowActions`. */
  actions?: ReactNode;
  /** `MenuItem`s for the ⋯ menu. The menu button only shows when this is set. */
  overflowActions?: ReactNode;
  /** Controlled visibility. Defaults to `count > 0`. */
  isOpen?: boolean;
  /** Accessible name of the bar. @default "Bulk actions" */
  "aria-label"?: string;
  className?: string;
}

/**
 * Floating bar for acting on selected rows: fixed to the bottom centre of the
 * viewport, with the selection count, a Clear control, the visible actions and
 * a ⋯ menu for the rest. It enters and leaves with a short fade (none under
 * reduced motion), sits under dialogs and drawers, and publishes its height so
 * the scroll container can reserve room with `useBulkActionBarInset()`. At
 * phone width Clear shrinks to an icon button and the actions wrap.
 *
 * Use for list or table selections. Not for one row's actions (use a row Menu)
 * or for page-level primary actions (use PageHeader actions).
 */
export function BulkActionBar({ ref, count, onClear, actions, overflowActions, isOpen, className, "aria-label": ariaLabel }: BulkActionBarProps) {
  const t = useKitMessages();
  const open = isOpen ?? count > 0;
  const [mounted, setMounted] = useState(open);
  const innerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    const timer = setTimeout(() => setMounted(false), EXIT_MS);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    const node = innerRef.current;
    if (!mounted || !open || !node) return;
    const root = document.documentElement;
    const publish = () => root.style.setProperty(BULK_ACTION_BAR_HEIGHT_VAR, `${node.parentElement!.offsetHeight}px`);
    publish();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(publish);
    observer?.observe(node);
    return () => {
      observer?.disconnect();
      root.style.removeProperty(BULK_ACTION_BAR_HEIGHT_VAR);
    };
  }, [mounted, open]);

  if (!mounted) return null;
  const clearLabel = t("Clear selection");
  return (
    // The bar floats over the viewport bottom; the wrapper ignores pointer events so only the panel is hit.
    <div
      ref={ref}
      data-slot="bulk-action-bar-layer"
      className={cn("screen-insets pointer-events-none fixed inset-x-0 bottom-0 z-sticky-header flex justify-center p-3 pb-[max(0.75rem,var(--safe-bottom))]", className)}
    >
      <div
        ref={innerRef}
        role="region"
        aria-label={ariaLabel ?? t("Bulk actions")}
        data-slot="bulk-action-bar"
        data-state={open ? "open" : "closed"}
        className={cn(
          "pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-card border border-border bg-background-raised p-2 shadow-popover",
          "transition-[opacity,translate] duration-(--duration-base) ease-standard starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none",
          !open && "translate-y-2 opacity-0",
        )}
      >
        <span data-slot="bulk-action-bar-count" role="status" className="px-1 text-body font-medium text-foreground tabular-nums">
          {t("{count} selected", { count })}
        </span>
        <Button variant="quiet" size="sm" onPress={onClear} aria-label={clearLabel} className="max-sm:hidden">
          {t("Clear")}
        </Button>
        <Button variant="quiet" size="icon-sm" onPress={onClear} aria-label={clearLabel} className="sm:hidden">
          <X />
        </Button>
        {actions ? (
          <div data-slot="bulk-action-bar-actions" className="flex flex-wrap items-center gap-2">
            {actions}
          </div>
        ) : null}
        {overflowActions ? (
          <MenuTrigger>
            <Button variant="secondary" size="icon-sm" aria-label={t("More actions")}>
              <MoreHorizontal />
            </Button>
            <Menu placement="top end">{overflowActions}</Menu>
          </MenuTrigger>
        ) : null}
      </div>
    </div>
  );
}

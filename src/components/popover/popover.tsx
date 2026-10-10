"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  Dialog as AriaDialog,
  Popover as AriaPopover,
  type DialogRenderProps,
  type PopoverProps as AriaPopoverProps,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { DialogTrigger, type DialogTriggerProps } from "../dialog/dialog";

/**
 * Shared surface for floating layers (Popover, Menu, ContextMenu, Breadcrumb
 * overflow): popover background, 6px radius, popover shadow, `z-popover`, and
 * a short CSS fade/zoom that slides away from the trigger.
 * @internal
 */
export const popoverSurface = cn(
  "z-popover rounded-control border border-border bg-popover text-body text-popover-foreground shadow-popover outline-none",
  "entering:animate-in entering:fade-in-0 entering:zoom-in-95",
  "exiting:animate-out exiting:fade-out-0 exiting:zoom-out-95",
  "placement-bottom:slide-in-from-top-1 placement-top:slide-in-from-bottom-1",
  "placement-left:slide-in-from-right-1 placement-right:slide-in-from-left-1",
  "duration-(--duration-base) ease-standard motion-reduce:animate-none",
);

/**
 * react-aria positions overlays with an inline `z-index: 100000`, which would
 * beat the Kit layer classes (`z-popover`, …). Spreading this as `style` drops
 * it so the token tiers decide stacking.
 * @internal
 */
export const kitLayerStyle: CSSProperties = { zIndex: undefined };

export interface PopoverProps extends Omit<AriaPopoverProps, "children" | "className"> {
  children?: ReactNode | ((opts: DialogRenderProps) => ReactNode);
  /** Accessible name for the popover dialog when its content has no heading. */
  "aria-label"?: string;
  /** Classes for the popover surface (padding defaults to `p-3`). */
  className?: string;
}

/**
 * Floating, non-blocking panel anchored to a trigger: quick edits, pickers,
 * small forms, previews. Contents are wrapped in a dialog, so focus moves in and
 * Escape / outside click close it.
 *
 * Put it inside a `DialogTrigger` after the trigger button (or pass
 * `triggerRef` + `isOpen`). Not for lists of actions (use `Menu`), hints (use
 * `Tooltip`) or blocking tasks (use `Dialog`).
 */
export function Popover({
  children,
  className,
  offset = 6,
  placement = "bottom start",
  "aria-label": ariaLabel,
  style,
  ...props
}: PopoverProps) {
  return (
    <AriaPopover
      offset={offset}
      placement={placement}
      data-slot="popover"
      className={cn(popoverSurface, "max-w-96 p-3", className)}
      style={(values) => ({ ...kitLayerStyle, ...(typeof style === "function" ? style(values) : style) })}
      {...props}
    >
      <AriaDialog aria-label={ariaLabel} className="outline-none">
        {children}
      </AriaDialog>
    </AriaPopover>
  );
}

/**
 * Opens a `Popover` placed after its trigger. Same component as
 * `DialogTrigger`; exported under this name for readability.
 */
export function PopoverTrigger(props: DialogTriggerProps) {
  return <DialogTrigger {...props} />;
}

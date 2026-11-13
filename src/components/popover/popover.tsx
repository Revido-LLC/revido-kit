"use client";

import type { ReactNode } from "react";
import {
  Dialog as AriaDialog,
  Popover as AriaPopover,
  type DialogRenderProps,
  type PopoverProps as AriaPopoverProps,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { kitLayerStyle, popoverSurface } from "../../lib/overlay";
import { DialogTrigger, type DialogTriggerProps } from "../dialog/dialog";

// Shared overlay styling lives in lib/overlay (Menu, Select, Tooltip… use it
// without depending on Popover); re-exported here for existing imports.
export { kitLayerStyle, popoverSurface } from "../../lib/overlay";

export interface PopoverProps extends Omit<AriaPopoverProps, "children" | "className"> {
  children?: ReactNode | ((opts: DialogRenderProps) => ReactNode);
  /** Accessible name for the popover dialog when its content has no heading. */
  "aria-label"?: string;
  /** Classes for the popover surface, which already has its own padding. */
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

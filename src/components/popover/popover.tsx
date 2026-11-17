"use client";

import type { ReactNode } from "react";
import {
  Dialog as AriaDialog,
  Popover as AriaPopover,
  type DialogRenderProps,
  type PopoverProps as AriaPopoverProps,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { kitLayerStyle, popoverSurface, useModalPortalContainer } from "../../lib/overlay";
import { DialogTrigger, type DialogTriggerProps } from "../dialog/dialog";

// Shared overlay styling lives in lib/overlay (Menu, Select, Tooltip… use it
// without depending on Popover); re-exported here for existing imports.
export { kitLayerStyle, popoverSurface } from "../../lib/overlay";

const WIDTHS = {
  auto: "max-w-(--popover-width-lg)",
  xs: "w-(--popover-width-xs) max-w-(--popover-viewport-max)",
  compact: "w-(--popover-width-compact) max-w-(--popover-viewport-max)",
  sm: "w-(--popover-width-sm) max-w-(--popover-viewport-max)",
  md: "w-(--popover-width-md) max-w-(--popover-viewport-max)",
  lg: "w-(--popover-width-lg) max-w-(--popover-viewport-max)",
  xl: "w-(--popover-width-xl) max-w-(--popover-viewport-max)",
} as const;
export type PopoverSize = keyof typeof WIDTHS;

export interface PopoverProps extends Omit<AriaPopoverProps, "children" | "className"> {
  /** Width from Kit layout tokens; auto follows content up to the wide limit. */
  size?: PopoverSize;
  /** Content rendered inside the popover; provide it when composing its body or slots. */
  children?: ReactNode | ((opts: DialogRenderProps) => ReactNode);
  /** Non-interactive preview: keep trigger focus and let React Aria label the popover itself. */
  preview?: boolean;
  /** Accessible name for the popover dialog when its content has no heading. */
  "aria-label"?: string;
  /** Classes for the popover surface, which already has its own padding. */
  className?: string;
}

/**
 * Floating, non-blocking panel anchored to a trigger: quick edits, pickers,
 * small forms, previews. Interactive contents are wrapped in a dialog, so focus
 * moves in. `preview` uses React Aria's preview mode and keeps trigger focus.
 *
 * Put it inside a `DialogTrigger` after the trigger button (or pass
 * `triggerRef` + `isOpen`). Not for lists of actions (use `Menu`), hints (use
 * `Tooltip`) or blocking tasks (use `Dialog`).
 */
export function Popover({
  children,
  className,
  size = "auto",
  offset = 6,
  placement = "bottom start",
  "aria-label": ariaLabel,
  preview = false,
  trigger,
  style,
  ...props
}: PopoverProps) {
  const portalContainer = useModalPortalContainer();
  return (
    <AriaPopover
      UNSTABLE_portalContainer={portalContainer}
      offset={offset}
      placement={placement}
      data-slot="popover"
      aria-label={preview ? ariaLabel : undefined}
      className={cn(popoverSurface, WIDTHS[size], "p-3", className)}
      style={(values) => ({ ...kitLayerStyle, ...(typeof style === "function" ? style(values) : style) })}
      {...props}
      trigger={preview ? "PreviewTrigger" : trigger}
    >
      {preview ? <div className="outline-none">{typeof children === "function" ? children({ close: () => props.onOpenChange?.(false) }) : children}</div> : <AriaDialog aria-label={ariaLabel} className="outline-none">{children}</AriaDialog>}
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

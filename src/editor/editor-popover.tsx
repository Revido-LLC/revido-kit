"use client";

import {
  Popover,
  type PopoverProps as AriaPopoverProps,
} from "react-aria-components";
import { cn } from "../lib/cn";
import { kitLayerStyle, popoverSurface } from "../lib/overlay";

interface EditorPopoverProps extends Omit<AriaPopoverProps, "className"> {
  className?: string;
}

/** Kit popover surface without a dialog: editor tools must preserve the insertion point. */
export function EditorPopover({
  className,
  style,
  ...props
}: EditorPopoverProps) {
  // The general Kit Popover wraps a Dialog, which schedules focus after its
  // entry transition. Suggestions and selection tools need a focus-free popup.
  return (
    <Popover
      isNonModal
      offset={6}
      data-slot="popover"
      className={cn(popoverSurface, "max-w-(--size-step-96) p-3", className)}
      style={(values) => ({
        ...kitLayerStyle,
        ...(typeof style === "function" ? style(values) : style),
      })}
      {...props}
    />
  );
}

"use client";

import { useMemo, type ReactNode, type ReactElement } from "react";
import {
  Dialog as AriaDialog,
  PopoverContext,
  type DialogProps,
  type DialogRenderProps,
  type PopoverProps as AriaPopoverProps,
  useSlottedContext,
} from "react-aria-components";
import { mergeRefs } from "react-aria/mergeRefs";
import type { Complete, NeedsOpenHandler } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { useRememberOpeners } from "../../lib/openers";
import { InlineDialog } from "../../lib/inline-dialog";
import { LayerPopover } from "../../lib/layer-popover";
import { kitLayerStyle, popoverSurface, popoverWidths } from "../../lib/overlay";
import { splitDataAttributes } from "../../lib/split-data-attributes";
import { useReopenFocus } from "../../lib/use-reopen-focus";
import { DialogTrigger, type DialogTriggerProps } from "../dialog/dialog";

// Shared overlay styling lives in lib/overlay (Menu, Select, Tooltip… use it
// without depending on Popover); re-exported here for existing imports.
export { kitLayerStyle, popoverSurface } from "../../lib/overlay";

/** With nothing but a Menu inside, the items reach the edges as in a Menu's own popover. React Aria puts a <template> and a hidden <span> beside the menu. */
const MENU_ONLY = "has-[>section>[data-slot=menu]]:not-has-[>section>:not(template,[hidden],[data-slot=menu])]:p-0";

export type PopoverSize = keyof typeof popoverWidths;

export interface PopoverProps extends Omit<AriaPopoverProps, "children" | "className"> {
  /** Width from Kit layout tokens; auto follows content up to the wide limit. */
  size?: PopoverSize;
  /** The popover's content. */
  children?: ReactNode | ((opts: DialogRenderProps) => ReactNode);
  /** Non-interactive preview: keep trigger focus and let React Aria label the popover itself. */
  preview?: boolean;
  /**
   * Draws the popover open in the page where you write it, for docs, previews and tests. It covers nothing and does not take
   * the focus. Use it without a trigger. `isOpen={false}` hides it, and a close button in it only calls `onOpenChange`.
   */
  inline?: boolean;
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
 * `triggerRef` + `isOpen`). Not for lists of actions (use `Menu`, which brings its own popover), hints (use
 * `Tooltip`) or blocking tasks (use `Dialog`).
 */
export function Popover<P extends PopoverProps>(props: Pick<PopoverProps, "children"> & Complete<P, PopoverProps, NeedsOpenHandler<P>>): ReactElement | null;
export function Popover({
  children,
  className,
  size = "auto",
  offset = 6,
  placement = "bottom start",
  "aria-label": ariaLabel,
  preview = false,
  inline = false,
  trigger,
  style,
  ...props
}: PopoverProps) {
  const context = useSlottedContext(PopoverContext);
  // A MenuTrigger names the menu and not the dialog around it.
  const labelledBy = !ariaLabel && context?.trigger === "MenuTrigger" ? context["aria-labelledby"] : undefined;
  const surface = cn(popoverSurface, popoverWidths[size], "p-3", MENU_ONLY);
  if (inline) {
    if (props.isOpen === false) return null;
    return (
      <div data-slot="popover" {...splitDataAttributes(props).data} className={cn(surface, className)} style={typeof style === "function" ? undefined : style}>
        <InlineDialog aria-label={ariaLabel} onClose={() => props.onOpenChange?.(false)} className="outline-none">{children}</InlineDialog>
      </div>
    );
  }
  return (
    <LayerPopover
      offset={offset}
      placement={placement}
      data-slot="popover"
      aria-label={preview ? ariaLabel : undefined}
      className={cn(surface, className)}
      style={(values) => ({ ...kitLayerStyle, ...(typeof style === "function" ? style(values) : style) })}
      {...props}
      trigger={preview ? "PreviewTrigger" : trigger}
    >
      {preview ? <div className="outline-none">{typeof children === "function" ? children({ close: () => props.onOpenChange?.(false) }) : children}</div> : <PopoverDialog aria-label={ariaLabel} aria-labelledby={labelledBy}>{children}</PopoverDialog>}
    </LayerPopover>
  );
}

/** The dialog inside. A sheet opened from it gives focus back to what opened this popover. */
function PopoverDialog(props: DialogProps) {
  const remember = useRememberOpeners();
  const reopened = useReopenFocus<HTMLElement>();
  const refs = useMemo(() => mergeRefs<HTMLElement>(remember, reopened), [remember, reopened]);
  // A menu scrolls within the height the popover has.
  return <AriaDialog ref={refs} className="outline-none has-[>[data-slot=menu]]:not-has-[>:not(template,[hidden],[data-slot=menu])]:max-h-[inherit]" {...props} />;
}

/**
 * Opens a `Popover` placed after its trigger. Same component as
 * `DialogTrigger`; exported under this name for readability.
 */
export function PopoverTrigger(props: DialogTriggerProps) {
  return <DialogTrigger {...props} />;
}

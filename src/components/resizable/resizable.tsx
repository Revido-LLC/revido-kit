"use client";

import {
  Group,
  Panel,
  Separator,
  type GroupProps,
  type Layout,
  type LayoutChangedMeta,
  type PanelProps,
  type SeparatorProps,
} from "react-resizable-panels";
import { cn } from "../../lib/cn";

export type ResizableLayout = Layout;
export type ResizableLayoutMeta = LayoutChangedMeta;

export type ResizableGroupProps = GroupProps;

/**
 * Splits an area into panels the user can resize by dragging or with arrow
 * keys on the handle: list + peek, sidebar + content, editor + preview.
 *
 * Persist sizes with `onLayoutChanged` (fires once a drag/keypress ends) and
 * feed them back via `defaultLayout` — apps store it in a cookie so the server
 * renders the remembered split. Not for fixed layouts (use CSS grid).
 */
export function ResizableGroup({ className, ...props }: ResizableGroupProps) {
  return <Group data-slot="resizable-group" className={cn("flex size-full", className)} {...props} />;
}

export type ResizablePanelProps = PanelProps;

/**
 * One pane of a `ResizableGroup`. Give it a stable `id` (layouts are keyed by
 * it) and sizes like `defaultSize="30%"`, `minSize="240px"`, `maxSize="50%"`.
 */
export function ResizablePanel({ className, ...props }: ResizablePanelProps) {
  return <Panel data-slot="resizable-panel" className={cn("min-h-0 min-w-0", className)} {...props} />;
}

export type ResizableHandleProps = SeparatorProps;

/**
 * The divider between panels: a 1px line with a grip, a 12px-wide hit area and
 * a resize cursor; hover → stronger, dragging → primary, keyboard focus → soft
 * halo. Must be a direct child of the group.
 */
export function ResizableHandle({ className, ...props }: ResizableHandleProps) {
  return (
    <Separator
      data-slot="resizable-handle"
      className={cn(
        "relative shrink-0 bg-border outline-none transition-colors duration-(--duration-fast) ease-standard",
        "aria-[orientation=vertical]:w-px aria-[orientation=horizontal]:h-px",
        "aria-[orientation=vertical]:cursor-col-resize aria-[orientation=horizontal]:cursor-row-resize",

        // position-exception: drag target and grip overlay the divider
        "after:absolute after:content-[''] aria-[orientation=vertical]:after:inset-y-0 aria-[orientation=vertical]:after:-inset-x-1.5 aria-[orientation=horizontal]:after:inset-x-0 aria-[orientation=horizontal]:after:-inset-y-1.5",

        // direction-exception: resize handle center uses physical coordinates

        // position-exception: drag target and grip overlay the divider
        "before:absolute before:top-1/2 before:left-1/2 before:z-raised before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-pill before:bg-border-strong before:content-[''] before:transition-colors aria-[orientation=vertical]:before:h-(--size-step-6) aria-[orientation=vertical]:before:w-(--size-step-1) aria-[orientation=horizontal]:before:h-(--size-step-1) aria-[orientation=horizontal]:before:w-(--size-step-6) data-[separator=hover]:before:bg-foreground-tertiary data-[separator=active]:before:bg-primary",
        "data-[separator=hover]:bg-border-strong data-[separator=active]:bg-primary",
        "focus-visible:bg-primary focus-visible:ring-3 focus-visible:ring-ring/35",
        className,
      )}
      {...props}
    />
  );
}

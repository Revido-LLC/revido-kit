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
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { cn } from "../../lib/cn";

export type ResizableLayout = Layout;
export type ResizableLayoutMeta = LayoutChangedMeta;

export type ResizableGroupProps = GroupProps;

/** Lets a grip ask its group for a larger area to grab. Gives back the function that ends it. */
const GripContext = createContext<(() => () => void) | undefined>(undefined);
/** px. A finger gets the 44px of every Kit control, a mouse the width of the grip's own gutter. */
const GRIP_TARGET = { coarse: 44, fine: 16 };

/**
 * Splits an area into panels the user can resize by dragging or with arrow
 * keys on the handle: list + peek, sidebar + content, editor + preview.
 *
 * Persist sizes with `onLayoutChanged` (fires once a drag/keypress ends) and
 * feed them back via `defaultLayout` — apps store it in a cookie so the server
 * renders the remembered split. Not for fixed layouts (use CSS grid).
 */
export function ResizableGroup({ className, children, ...props }: ResizableGroupProps) {
  const [grips, setGrips] = useState(0);
  const addGrip = useCallback(() => {
    setGrips((count) => count + 1);
    return () => setGrips((count) => count - 1);
  }, []);
  return (
    <Group data-slot="resizable-group" className={cn("flex size-full", className)} resizeTargetMinimumSize={grips > 0 ? GRIP_TARGET : undefined} {...props}>
      <GripContext.Provider value={addGrip}>{children}</GripContext.Provider>
    </Group>
  );
}

export type ResizablePanelProps = PanelProps;

/**
 * One pane of a `ResizableGroup`. Give it a stable `id` (layouts are keyed by
 * it) and sizes like `defaultSize="30%"`, `minSize="240px"`, `maxSize="50%"`.
 */
export function ResizablePanel({ className, ...props }: ResizablePanelProps) {
  return <Panel data-slot="resizable-panel" className={cn("min-h-0 min-w-0", className)} {...props} />;
}

export interface ResizableHandleProps extends SeparatorProps {
  /**
   * `line` is a 1px line with a small grip on it, for panels that touch. `grip` is a large grip without a line, in a 16px
   * gutter of its own: for panels that are cards, and for touch screens, where 44px around it can be grabbed.
   * @default "line"
   */
  variant?: "line" | "grip";
}

const HANDLE = {
  line: cn(
    "bg-border aria-[orientation=vertical]:w-px aria-[orientation=horizontal]:h-px",
    // position-exception: drag target and grip overlay the divider
    "aria-[orientation=vertical]:after:-inset-x-1.5 aria-[orientation=horizontal]:after:-inset-y-1.5",
    "before:bg-border-strong aria-[orientation=vertical]:before:h-(--size-step-6) aria-[orientation=vertical]:before:w-(--size-step-1) aria-[orientation=horizontal]:before:h-(--size-step-1) aria-[orientation=horizontal]:before:w-(--size-step-6)",
    "data-[separator=hover]:bg-border-strong data-[separator=active]:bg-primary",
    "focus-visible:bg-primary focus-visible:ring-2 focus-visible:ring-ring",
  ),
  grip: cn(
    "aria-[orientation=vertical]:w-(--size-step-4) aria-[orientation=horizontal]:h-(--size-step-4)",
    // The group measures the same 44px. They lie over the panels, so a finger there drags and does not scroll.
    // position-exception: drag target and grip overlay the divider
    "aria-[orientation=vertical]:after:inset-x-0 aria-[orientation=horizontal]:after:inset-y-0 pointer-coarse:aria-[orientation=vertical]:after:-inset-x-3.5 pointer-coarse:aria-[orientation=horizontal]:after:-inset-y-3.5",
    "before:bg-foreground-quaternary aria-[orientation=vertical]:before:h-(--size-step-12) aria-[orientation=vertical]:before:w-(--size-step-1-5) aria-[orientation=horizontal]:before:h-(--size-step-1-5) aria-[orientation=horizontal]:before:w-(--size-step-12)",
    "focus-visible:before:bg-primary focus-visible:before:ring-2 focus-visible:before:ring-ring focus-visible:before:ring-offset-2 focus-visible:before:ring-offset-background",
  ),
} as const;

/**
 * The divider between panels: a 1px line with a grip, a 12px-wide hit area and
 * a resize cursor; hover → stronger, dragging → primary, keyboard focus → soft
 * halo. `variant="grip"` leaves out the line for a larger grip. Must be a direct child of the group.
 */
export function ResizableHandle({ className, variant = "line", ...props }: ResizableHandleProps) {
  const addGrip = useContext(GripContext);
  useEffect(() => (variant === "grip" ? addGrip?.() : undefined), [variant, addGrip]);
  return (
    <Separator
      data-slot="resizable-handle"
      data-variant={variant}
      className={cn(
        "relative shrink-0 outline-none transition-colors duration-(--duration-fast) ease-standard",
        "aria-[orientation=vertical]:cursor-col-resize aria-[orientation=horizontal]:cursor-row-resize",

        // position-exception: drag target and grip overlay the divider
        "after:absolute after:content-[''] aria-[orientation=vertical]:after:inset-y-0 aria-[orientation=horizontal]:after:inset-x-0",

        // direction-exception: resize handle center uses physical coordinates

        // position-exception: drag target and grip overlay the divider
        "before:absolute before:top-1/2 before:left-1/2 before:z-raised before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-pill before:content-[''] before:forced-mark before:transition-colors data-[separator=hover]:before:bg-foreground-tertiary data-[separator=active]:before:bg-primary",
        HANDLE[variant],
        className,
      )}
      {...props}
    />
  );
}

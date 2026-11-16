"use client";

import { createContext, useContext } from "react";
import {
  Separator,
  Toolbar as AriaToolbar,
  type ToolbarProps as AriaToolbarProps,
} from "react-aria-components";
import { cn } from "../../lib/cn";

const OrientationContext = createContext<"horizontal" | "vertical">("horizontal");

export interface ToolbarProps extends Omit<AriaToolbarProps, "className"> {
  className?: string;
}

/**
 * A row of controls that acts as one tab stop: Tab enters/leaves, arrow keys
 * move between controls. For filter bars, display options and editor
 * formatting rows. Needs an `aria-label`.
 *
 * Fill it with Kit `Button`s, `MenuTrigger`s and toggles; split groups with
 * `ToolbarSeparator`. Not for page-level actions in the top bar (plain buttons),
 * switching views (use `SegmentedControl`) or a list page's search + filter row
 * (use `ViewToolbar`).
 */
export function Toolbar({ className, orientation = "horizontal", ...props }: ToolbarProps) {
  return (
    <OrientationContext.Provider value={orientation}>
      <AriaToolbar
        data-slot="toolbar"
        orientation={orientation}
        className={cn("flex items-center gap-1 orientation-vertical:flex-col orientation-vertical:items-stretch", className)}
        {...props}
      />
    </OrientationContext.Provider>
  );
}

/** A thin divider between groups of toolbar controls (orientation follows the toolbar). */
export function ToolbarSeparator({ className }: { className?: string }) {
  const toolbarOrientation = useContext(OrientationContext);
  return (
    <Separator
      data-slot="toolbar-separator"
      orientation={toolbarOrientation === "horizontal" ? "vertical" : "horizontal"}
      className={cn(
        "shrink-0 border-none bg-border",
        toolbarOrientation === "horizontal" ? "h-(--size-step-4) w-px" : "h-px w-full",
        className,
      )}
    />
  );
}

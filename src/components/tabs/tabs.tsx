"use client";

import { createContext, useContext } from "react";
import {
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
  type TabListProps as AriaTabListProps,
  type TabPanelProps as AriaTabPanelProps,
  type TabProps as AriaTabProps,
  type TabsProps as AriaTabsProps,
} from "react-aria-components";
import { cn } from "../../lib/cn";

type TabsSize = "sm" | "md";

const SizeContext = createContext<TabsSize>("md");

const TAB_SIZES = {
  sm: "h-6 px-2.5 text-xs",
  md: "h-control-compact px-3 text-body",
} as const;

export interface TabsProps extends Omit<AriaTabsProps, "className" | "orientation"> {
  /** `md` (default) is 32px tall like a control; `sm` 28px for toolbars and panels. */
  size?: TabsSize;
  className?: string;
}

/**
 * Segmented tabs — the one tab system in the Kit: a pill track with the
 * selected tab raised. Switches between views of the same object (Overview /
 * Activity / Files) or filters a list.
 *
 * Compose `TabList` + `Tab` (+ `TabPanel` when tabs swap content). Arrow keys
 * move between tabs. Not for page navigation between routes — pass `href` on
 * `Tab` only when each tab is a URL; not for on/off settings (use Switch).
 */
export function Tabs({ size = "md", className, ...props }: TabsProps) {
  return (
    <SizeContext.Provider value={size}>
      <AriaTabs data-slot="tabs" data-size={size} className={cn("flex flex-col gap-3", className)} {...props} />
    </SizeContext.Provider>
  );
}

export interface TabListProps<T extends object = object> extends Omit<AriaTabListProps<T>, "className"> {
  className?: string;
}

/** The pill track holding the `Tab`s. Needs an `aria-label`. */
export function TabList<T extends object>({ className, ...props }: TabListProps<T>) {
  return (
    <AriaTabList
      data-slot="tab-list"
      className={cn("inline-flex w-fit items-center gap-0.5 rounded-pill bg-background-sunken p-0.5", className)}
      {...props}
    />
  );
}

export interface TabProps extends Omit<AriaTabProps, "className"> {
  className?: string;
}

/** One segment. `id` links it to the `TabPanel` with the same id. */
export function Tab({ className, ...props }: TabProps) {
  const size = useContext(SizeContext);
  return (
    <AriaTab
      data-slot="tab"
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-pill font-medium",
        "text-foreground-secondary outline-none select-none",
        "transition-[background-color,color,box-shadow] duration-(--duration-fast) ease-standard",
        "hovered:text-foreground data-[hovered]:not-data-[selected]:bg-background-hover selected:bg-background-raised selected:text-foreground selected:shadow-card",
        "focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:text-foreground-quaternary",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        TAB_SIZES[size],
        className,
      )}
      {...props}
    />
  );
}

export interface TabPanelProps extends Omit<AriaTabPanelProps, "className"> {
  className?: string;
}

/** Content for the `Tab` with the same `id`. Only the selected panel renders. */
export function TabPanel({ className, ...props }: TabPanelProps) {
  return (
    <AriaTabPanel
      data-slot="tab-panel"
      className={cn("rounded-card outline-none focus-visible:ring-3 focus-visible:ring-ring/35", className)}
      {...props}
    />
  );
}

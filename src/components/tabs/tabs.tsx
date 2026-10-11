"use client";

import { createContext, useContext, useRef } from "react";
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
import { SegmentIndicator, useSegmentIndicator } from "./segment-indicator";
import { segmentStyles } from "./segment-styles";

type TabsSize = "sm" | "md";

const SizeContext = createContext<TabsSize>("md");
const SEGMENT_SELECTOR = '[data-slot="tab"]';

export interface TabsProps extends Omit<AriaTabsProps, "className" | "orientation"> {
  /** `md` (default) is 32px tall like a control; `sm` 28px for toolbars and panels. */
  size?: TabsSize;
  className?: string;
}

/**
 * Segmented tabs — the one tab system in the Kit: a pill track with the
 * selected tab raised. Switches between views of the same object (Overview /
 * Activity / Files) or filters a list. For alternate presentations of the
 * same data with no panels (Board / List), use SegmentedControl.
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

/**
 * The pill track holding the `Tab`s. Needs an `aria-label`. The selected pill
 * slides between tabs (shared with SegmentedControl via `segment-indicator`).
 */
export function TabList<T extends object>({ className, ...props }: TabListProps<T>) {
  const trackRef = useRef<HTMLDivElement>(null);
  const size = useContext(SizeContext);
  const { box, animated } = useSegmentIndicator(trackRef, SEGMENT_SELECTOR, [size]);

  return (
    // The wrapper is the pill's offset parent. The pill is a sibling before the
    // track: React Aria's TabList only renders collection items as children.
    // `data-pill` tells the tabs (via `group-data-pill`) the pill now paints the raised surface.
    <div data-slot="tab-list-frame" data-pill={box ? "" : undefined} className="group/segments relative isolate w-fit">
      <SegmentIndicator box={box} animated={animated} slot="tab-indicator" />
      <AriaTabList ref={trackRef} data-slot="tab-list" className={cn(segmentStyles.track, className)} {...props} />
    </div>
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
      className={cn(...segmentStyles.segment, segmentStyles.sizes[size], className)}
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

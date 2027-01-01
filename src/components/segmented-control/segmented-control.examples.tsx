"use client";

import { useState } from "react";
import { CalendarDays, LayoutGrid, List } from "lucide-react";
import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { SegmentedControl } from "./segmented-control";

const viewOptions = [
  { value: "board", label: "Board", leading: { kind: "icon", icon: <LayoutGrid /> } },
  { value: "list", label: "List", leading: { kind: "icon", icon: <List /> } },
] as const;

function ViewSwitcher({ size = "md", iconOnly = false }: { size?: "sm" | "md"; iconOnly?: boolean }) {
  const [view, setView] = useState<"board" | "list">("board");
  return <SegmentedControl aria-label="Project view" value={view} onChange={setView} options={viewOptions} size={size} iconOnly={iconOnly} />;
}

function IconOnlyExample() {
  const [view, setView] = useState<"board" | "list" | "calendar">("board");
  return (
    <SegmentedControl
      aria-label="Project view"
      value={view}
      onChange={setView}
      iconOnly
      options={[...viewOptions, { value: "calendar", label: "Calendar", leading: { kind: "icon", icon: <CalendarDays /> } }]}
    />
  );
}

function ResponsiveExample() {
  const [view, setView] = useState<"board" | "list">("board");
  return <SegmentedControl aria-label="Project view" value={view} onChange={setView} options={viewOptions} hideLabelsBelow="sm" />;
}

function TextOnlyExample() {
  const [view, setView] = useState<"day" | "week" | "month">("week");
  return (
    <SegmentedControl
      aria-label="Calendar period"
      value={view}
      onChange={setView}
      options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]}
    />
  );
}

function TaskLayout() {
  const [value, setValue] = useState<"list" | "board">("list");
  return <SegmentedControl aria-label="Task layout" value={value} onChange={setValue} options={[{ value: "list", label: "List" }, { value: "board", label: "Board" }]} />;
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <ViewSwitcher size="sm" />,
    component: "SegmentedControl",
    category: "navigation",
    status: "stable",
    description: "An exclusive pill switcher for alternate presentations of the same data. Same look and sliding pill as Tabs, but a radiogroup with no panels.",
    whenToUse: ["Switching Board and List views of one collection.", "Switching a calendar period or chart type."],
    whenNotToUse: ["Switching sections that own their own content (tabpanels) — use Tabs.", "Turning a setting on or off — use Switch.", "More than about five choices — use Select."],
    keyboard: ["Tab — reach the chosen option", "Arrow keys — choose the next or previous option, and wrap around; with keyboardActivation=\"manual\" and inside a Toolbar they only move the focus", "Space / Enter — choose the focused option"],
    tokens: ["background-sunken", "background-raised", "shadow-card", "foreground-secondary", "radius-button"],
    related: ["Tabs", "Switch", "Select"],
    controls: { size: { type: "select", options: ["sm", "md"] as const, default: "md" }, iconOnly: { type: "boolean", default: false } },
    playground: ({ size, iconOnly }) => <ViewSwitcher size={size as "sm" | "md"} iconOnly={iconOnly} />,
  },
  [
    { name: "View switcher",
    description: "Shows view switcher with SegmentedControl. Use it for switching Board and List views of one collection.", render: () => <ViewSwitcher />, code: `<SegmentedControl aria-label="Project view" value={view} onChange={setView} options={[{ value: "board", label: "Board", leading: { kind: "icon", icon: <LayoutGrid /> } }, { value: "list", label: "List", leading: { kind: "icon", icon: <List /> } }]} />` },
    { name: "Sizes",
    description: "Shows sizes with SegmentedControl. Use it for switching Board and List views of one collection.", render: () => <ExampleMatrix label="SegmentedControl sizes" rows={["sm", "md"] as const} columns={["View"] as const} renderCell={(size) => <ViewSwitcher size={size} />} />, code: `<SegmentedControl aria-label="View" size="sm" value={view} onChange={setView} options={viewOptions} />` },
    { name: "Icon only",
    description: "Shows icon only with SegmentedControl. Use it for switching Board and List views of one collection.", render: () => <IconOnlyExample />, code: `<SegmentedControl aria-label="Project view" iconOnly value={view} onChange={setView} options={viewOptions} />` },
    { name: "Compact on small screens", description: "Labels hide below sm (icons stay; the label is still the accessible name) — for view switches in a ViewToolbar.", render: () => <ResponsiveExample />, code: `<SegmentedControl aria-label="Project view" hideLabelsBelow="sm" value={view} onChange={setView} options={viewOptions} />` },
    { name: "Text only",
    description: "Shows text only with SegmentedControl. Use it for switching Board and List views of one collection.", render: () => <TextOnlyExample />, code: `<SegmentedControl aria-label="Calendar period" value={period} onChange={setPeriod} options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />` },

    {
      name: "List or board",
      description: "Offer two or three views of the same data, and keep the chosen one in state or the URL.",
      render: () => <TaskLayout />,
      code: `<SegmentedControl
  aria-label="Task layout"
  value="list"
  onChange={setLayout}
  options={[
    { value: "list", label: "List" },
    { value: "board", label: "Board" },
  ]}
/>`,
    },
  ],
);

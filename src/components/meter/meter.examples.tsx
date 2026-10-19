"use client";

import { defineExamples } from "../../lib/examples";
import { Meter, type MeterSegment } from "./meter";

const delivery: MeterSegment[] = [
  { id: "deployed", label: "Deployed", value: 4, tone: "success" },
  { id: "claimed", label: "Claimed", value: 2, tone: "warning" },
  { id: "in-progress", label: "In progress", value: 15, tone: "info" },
];

export const { meta, examples } = defineExamples(
  {
    component: "Meter", category: "data-display", status: "stable",
    description: "Single or stacked progress with semantic segment fills and hover, keyboard and tap breakdowns.",
    whenToUse: ["Known progress against a positive maximum.", "Delivery states with fixed colors assigned by meaning."],
    whenNotToUse: ["Unknown scope — show No scope yet.", "Indeterminate loading — use Spinner.", "Compact record property — use ProgressPill."],
    keyboard: ["Tab — reveal the full breakdown", "Escape — dismiss the tooltip", "Touch — tap a segment to toggle its breakdown"],
    tokens: ["primary", "success", "warning", "info", "destructive", "foreground-quaternary", "foreground-tertiary", "background-active", "background", "ring", "radius-pill"],
    related: ["ProgressPill", "Tooltip", "StatCard"],
    preview: () => <Meter label="Features" value={6} max={26} segments={delivery} showLegend={false} />,
    controls: {
      value: { type: "number", default: 42, min: 0, max: 100 },
      size: { type: "select", options: ["sm", "md"], default: "md" },
      showHeader: { type: "boolean", default: true },
      tooltip: { type: "boolean", default: true },
    },
    playground: ({ value, size, showHeader, tooltip }) => <Meter label="Upload" value={value} size={size as "sm" | "md"} showHeader={showHeader} tooltip={tooltip} />,
  },
  [
    {
      name: "Single and stacked",
      render: () => <div className="w-full space-y-4"><Meter label="Upload" value={65} valueText="13 of 20 files" /><Meter label="Features" value={6} max={26} segments={delivery} showLegend={false} /></div>,
      code: `<Meter label="Upload" value={65} valueText="13 of 20 files" />
<Meter label="Features" value={6} max={26} segments={[
  { id: "deployed", label: "Deployed", value: 4, tone: "success" },
  { id: "claimed", label: "Claimed", value: 2, tone: "warning" },
  { id: "in-progress", label: "In progress", value: 15, tone: "info" },
]} showLegend={false} />`,
    },
    {
      name: "With legend",
      render: () => <Meter label="Features" value={6} max={26} segments={delivery} details="Colors keep their delivery meaning in every row." trailing="26 total" />,
      code: `<Meter label="Delivery" value={4} max={10} segments={[{ id: "done", label: "Deployed", value: 4, tone: "success" }]} showLegend details="Verified delivery" />`,
    },
    {
      name: "Sizes",
      render: () => <div className="w-full space-y-4"><Meter label="Small · 4px" value={40} size="sm" /><Meter label="Medium · 8px" value={40} size="md" /></div>,
      code: `<Meter label="Small" value={40} size="sm" />
<Meter label="Medium" value={40} size="md" />`,
    },
    {
      name: "Empty",
      render: () => <Meter label="Upload" value={0} max={20} valueText="0 of 20 files" />,
      code: `<Meter label="Upload" value={0} max={20} valueText="0 of 20 files" />`,
    },
    {
      name: "Overflow guard",
      description: "Values above max and overflowing segment totals are rejected with RangeError; validate data before rendering.",
      render: () => <div className="w-full space-y-2"><Meter label="Complete" value={100} /><p className="text-xs text-foreground-tertiary">Overflow is rejected: value 101 with max 100 throws RangeError.</p></div>,
      code: `<Meter label="Complete" value={100} max={100} />`,
    },
  ],
);

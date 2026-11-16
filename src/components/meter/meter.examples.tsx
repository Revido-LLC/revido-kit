"use client";

import { defineExamples } from "../../lib/examples";
import { useAmountFormatter } from "../amount/amount";
import { Meter, type MeterSegment } from "./meter";

const delivery: MeterSegment[] = [
  { id: "deployed", label: "Deployed", value: 4, tone: "success" },
  { id: "claimed", label: "Claimed", value: 2, tone: "warning" },
  { id: "in-progress", label: "In progress", value: 15, tone: "info" },
];

const progress: MeterSegment[] = [
  { id: "done", label: "Done", value: 92, tone: "primary" },
  { id: "planned", label: "Planned", value: 24, tone: "primary", variant: "projected" },
];
const milestones = [{ id: "m1", value: 130, label: "Milestone 1" }, { id: "m2", value: 150, label: "Milestone 2" }];
const balance: MeterSegment[] = [
  { id: "paid", label: "Paid", value: 1200, tone: "success" },
  { id: "due", label: "Due", value: 450, tone: "warning" },
];

/** Money in the Kit locale (KitProvider `locale`), like every other Kit number. */
function BalanceMeter() {
  const euros = useAmountFormatter({ format: { style: "currency", currency: "EUR", maximumFractionDigits: 0 } });
  return <Meter label="Balance" value={1200} max={2000} segments={balance} valueFormat={euros} valueText={`${euros(1200)} of ${euros(2000)}`} />;
}

export const { meta, examples } = defineExamples(
  {
    component: "Meter", category: "data-display", status: "stable",
    description: "Single or stacked progress with semantic segment fills and hover, keyboard and tap breakdowns.",
    whenToUse: ["Known progress against a positive maximum.", "Delivery states with fixed colors assigned by meaning.", "Progress toward a goal that can be exceeded, with reference ticks."],
    whenNotToUse: ["Unknown scope — show No scope yet.", "Indeterminate loading — use Spinner.", "Compact record property — use ProgressPill."],
    keyboard: ["Tab — reveal the full breakdown", "Escape — dismiss the tooltip", "Touch — tap a segment to toggle its breakdown"],
    tokens: ["primary", "success", "warning", "info", "destructive", "foreground-quaternary", "foreground-tertiary", "foreground", "background-active", "background", "ring", "radius-pill"],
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
      name: "Threshold with a percentage scale",
      description: "Shows threshold with a percentage scale with Meter. Use it for known progress against a positive maximum.",
      render: () => <Meter label="Operating margin" value={30} max={100} target={{ value: 12, label: "Hurdle" }} showMarkLabels showScaleLabels valueFormat={(value) => `${value}%`} />,
      code: `<Meter label="Operating margin" value={30} max={100} target={{ value: 12, label: "Hurdle" }} showMarkLabels showScaleLabels />`,
    },
    {
      name: "Single and stacked",
      description: "Shows single and stacked with Meter. Use it for known progress against a positive maximum.",
      render: () => <div className="w-full flex flex-col gap-4"><Meter label="Upload" value={65} valueText="13 of 20 files" /><Meter label="Features" value={6} max={26} segments={delivery} showLegend={false} /></div>,
      code: `<Meter label="Upload" value={65} valueText="13 of 20 files" />
<Meter label="Features" value={6} max={26} segments={[
  { id: "deployed", label: "Deployed", value: 4, tone: "success" },
  { id: "claimed", label: "Claimed", value: 2, tone: "warning" },
  { id: "in-progress", label: "In progress", value: 15, tone: "info" },
]} showLegend={false} />`,
    },
    {
      name: "With legend",
      description: "A legend with token swatches under the track. valueFormat (here euros) formats every number; build it from the Kit locale inside a component, e.g. `const euros = useAmountFormatter({ format: { style: \"currency\", currency: \"EUR\", maximumFractionDigits: 0 } })`.",
      render: () => <div className="w-full flex flex-col gap-4">
        <Meter label="Features" value={6} max={26} segments={delivery} details="Colors keep their delivery meaning in every row." trailing="26 total" />
        <BalanceMeter />
      </div>,
      code: `<Meter label="Delivery" value={4} max={10} segments={[{ id: "done", label: "Deployed", value: 4, tone: "success" }]} showLegend details="Verified delivery" />
// euros is a formatter in the Kit locale; create it inside your component:
// const euros = useAmountFormatter({ format: { style: "currency", currency: "EUR", maximumFractionDigits: 0 } });
<Meter label="Balance" value={1200} max={2000} valueFormat={euros} valueText={\`\${euros(1200)} of \${euros(2000)}\`}
  segments={[{ id: "paid", label: "Paid", value: 1200, tone: "success" }, { id: "due", label: "Due", value: 450, tone: "warning" }]} />`,
    },
    {
      name: "Target and markers",
      description: "Progress toward a goal line with ticks beyond it. Without max, the scale extends to the furthest mark; percentages are measured against the target.",
      render: () => <Meter label="Monthly goal" value={92} target={{ value: 110, label: "Target" }} markers={milestones} segments={progress} valueText="92 of 110 · 18 to go" />,
      code: `<Meter label="Monthly goal" value={92} target={{ value: 110, label: "Target" }}
  markers={[{ value: 130, label: "Milestone 1" }, { value: 150, label: "Milestone 2" }]}
  segments={[{ id: "done", label: "Done", value: 92, tone: "primary" },
             { id: "planned", label: "Planned", value: 24, tone: "primary", variant: "projected" }]}
  valueText="92 of 110 · 18 to go" />`,
    },
    {
      name: "Over target",
      description: "Values may pass the target; the summary can exceed 100%. An explicit max still rejects overflow.",
      render: () => <Meter label="Monthly goal" value={138} target={{ value: 110, label: "Target" }} markers={milestones} showMarkLabels valueText="138 of 110 · 12 to Milestone 2" />,
      code: `<Meter label="Monthly goal" value={138} target={{ value: 110, label: "Target" }}
  markers={[{ value: 130, label: "Milestone 1" }, { value: 150, label: "Milestone 2" }]} showMarkLabels />`,
    },
    {
      name: "Sizes",
      description: "Shows sizes with Meter. Use it for known progress against a positive maximum.",
      render: () => <div className="w-full flex flex-col gap-4"><Meter label="Small · 4px" value={40} size="sm" /><Meter label="Medium · 8px" value={40} size="md" /></div>,
      code: `<Meter label="Small" value={40} size="sm" />
<Meter label="Medium" value={40} size="md" />`,
    },
    {
      name: "Empty",
      description: "Shows empty with Meter. Use it for known progress against a positive maximum.",
      render: () => <Meter label="Upload" value={0} max={20} valueText="0 of 20 files" />,
      code: `<Meter label="Upload" value={0} max={20} valueText="0 of 20 files" />`,
    },
    {
      name: "Overflow guard",
      description: "Values above max and overflowing segment totals are rejected with RangeError; validate data before rendering.",
      render: () => <div className="w-full flex flex-col gap-2"><Meter label="Complete" value={100} /><p className="text-xs text-foreground-tertiary">Overflow is rejected: value 101 with max 100 throws RangeError.</p></div>,
      code: `<Meter label="Complete" value={100} max={100} />`,
    },
  ],
);

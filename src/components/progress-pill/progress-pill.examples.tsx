"use client";

import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { ProgressPill } from "./progress-pill";

const TONES = ["primary", "success", "warning"] as const;
const TONE_PROGRESS = {
  primary: { value: 42, detail: "5 of 12 features done" },
  success: { value: 100, detail: "All 12 features done" },
  warning: { value: 25, detail: "3 of 12 features done" },
} as const;

export const { meta, examples } = defineExamples(
  {
    preview: () => <ProgressPill value={42} detail="5 of 12 features done" />,
    component: "ProgressPill", category: "feedback", status: "stable",
    description: "Compact tabular percentage and progress track with detail available on hover or focus.",
    whenToUse: ["Known completion at the end of a record's property bar."],
    whenNotToUse: ["Unknown scope — show No scope yet.", "Pending button actions — use Spinner."],
    keyboard: ["Tab — focus to read detail", "Escape — dismiss detail"],
    tokens: ["background-sunken", "background-active", "foreground-secondary", "primary", "success", "warning", "ring", "radius-pill", "size-control-compact"],
    related: ["PropertySelect", "Tooltip"],
    controls: {
      value: { type: "number", default: 42, min: 0, max: 100 },
      tone: { type: "select", options: TONES, default: "primary" },
      detail: { type: "text", default: "5 of 12 features done" },
    },
    playground: ({ value, tone, detail }) => <ProgressPill value={value} tone={tone as (typeof TONES)[number]} detail={detail} />,
  },
  [
    {
      name: "Tones",
      description: "Compares the semantic tones of ProgressPill. Use it for known completion at the end of a record's property bar.",
      render: () => <ExampleMatrix label="ProgressPill tones" rows={TONES} columns={["Progress"] as const}
        renderCell={(tone) => <ProgressPill tone={tone} {...TONE_PROGRESS[tone]} />} />,
      code: `<ProgressPill value={42} detail="5 of 12 features done" />
<ProgressPill value={100} tone="success" detail="All 12 features done" />`,
    },
    {
      name: "Zero and complete",
      description: "Shows zero and complete with ProgressPill. Use it for known completion at the end of a record's property bar.",
      render: () => <ExampleMatrix label="ProgressPill completion states" rows={["Zero", "Complete"] as const} columns={["Progress"] as const}
        renderCell={(state) => <ProgressPill value={state === "Zero" ? 0 : 100} />} />,
      code: `<ProgressPill value={0} />
<ProgressPill value={100} />`,
    },
    {
      name: "Descriptive value tooltip",
      description: "Shows descriptive value tooltip with ProgressPill. Use it for known completion at the end of a record's property bar.",
      render: () => <div className="flex flex-wrap gap-3"><ProgressPill value={42} valueText="42% of planned SP" /><ProgressPill value={42} valueText="42% of planned SP" tooltip={false} /></div>,
      code: `<ProgressPill value={42} valueText="42% of planned SP" />
<ProgressPill value={42} valueText="42% of planned SP" tooltip={false} />`,
    },
  ],
);

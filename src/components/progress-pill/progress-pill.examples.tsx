import { defineExamples } from "../../lib/examples";
import { ProgressPill } from "./progress-pill";

const TONES = ["primary", "success", "warning"] as const;

export const { meta, examples } = defineExamples(
  {
    component: "ProgressPill", category: "feedback", status: "beta",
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
      render: () => <div className="flex flex-wrap gap-2"><ProgressPill value={42} detail="5 of 12 features done" /><ProgressPill value={100} tone="success" detail="All 12 features done" /><ProgressPill value={25} tone="warning" detail="3 of 12 features done" /></div>,
      code: `<ProgressPill value={42} detail="5 of 12 features done" />
<ProgressPill value={100} tone="success" detail="All 12 features done" />`,
    },
    {
      name: "Zero and complete",
      render: () => <div className="flex gap-2"><ProgressPill value={0} /><ProgressPill value={100} /></div>,
      code: `<ProgressPill value={0} />
<ProgressPill value={100} />`,
    },
  ],
);

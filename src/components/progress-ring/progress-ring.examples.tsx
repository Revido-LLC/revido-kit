"use client";

import { defineExamples } from "../../lib/examples";
import { ProgressRing, type ProgressRingShape, type ProgressRingSize, type ProgressRingTone } from "./progress-ring";

const SHAPES: ProgressRingShape[] = ["circle", "arc"];
const SIZES: ProgressRingSize[] = ["sm", "md", "lg"];
const TONES: ProgressRingTone[] = ["primary", "success", "warning", "danger", "info"];

export const { meta, examples } = defineExamples(
  {
    preview: () => <ProgressRing value={72} size="md" label="Quota usage" />,
    component: "ProgressRing",
    category: "feedback",
    status: "beta",
    description: "Circular or half-circle gauge for KPI ratios, quota usage, and goal completion.",
    whenToUse: [
      "Dashboard quota rings, seat utilization, or compact completion dials.",
      "Pair with `valueText` and `caption` for human- and agent-readable status labels.",
    ],
    whenNotToUse: [
      "Multi-segment or target-tick scales — use Meter.",
      "Indeterminate pending actions — use Spinner.",
      "Compact inline table cells — use ProgressPill.",
    ],
    keyboard: ["Non-interactive progressbar; exposes aria-valuenow, aria-valuemin, aria-valuemax, and aria-valuetext."],
    tokens: ["primary", "success", "warning", "destructive", "info", "background-active", "foreground", "foreground-tertiary"],
    related: ["Meter", "ProgressPill", "Spinner", "StatCard"],
    controls: {
      shape: { type: "select", options: SHAPES, default: "circle" },
      size: { type: "select", options: SIZES, default: "md" },
      tone: { type: "select", options: TONES, default: "primary" },
      value: { type: "number", default: 72 },
      caption: { type: "text", default: "Used" },
    },
    playground: ({ shape, size, tone, value, caption }) => (
      <ProgressRing
        value={value}
        shape={shape as ProgressRingShape}
        size={size as ProgressRingSize}
        tone={tone as ProgressRingTone}
        caption={caption || undefined}
        label="Quota usage"
      />
    ),
  },
  [
    {
      name: "Shapes and sizes",
      description: "Full circle and half-circle arc dials across compact, medium, and large scales.",
      render: () => (
        <div className="flex flex-wrap items-center gap-6">
          <ProgressRing value={72} size="sm" label="Small quota" />
          <ProgressRing value={72} size="md" label="Medium quota" />
          <ProgressRing value={72} size="lg" caption="Storage" label="Large quota" />
          <ProgressRing value={64} shape="arc" size="lg" caption="Monthly limit" label="Arc quota" />
        </div>
      ),
      code: `<ProgressRing value={72} size="lg" caption="Storage" label="Storage quota" />\n<ProgressRing value={64} shape="arc" size="lg" caption="Monthly limit" label="API quota" />`,
    },
    {
      name: "Tones and quota labels",
      description: "Semantic tones paired with explicit valueText and captions so state never relies on colour alone.",
      render: () => (
        <div className="flex flex-wrap items-center gap-6">
          <ProgressRing value={18} max={25} valueText="18 / 25" caption="Seats active" tone="success" size="lg" label="Seats active" />
          <ProgressRing value={86} tone="warning" size="md" caption="Near limit" label="Bandwidth usage" />
          <ProgressRing value={98} tone="danger" size="md" caption="Exceeded" label="Error budget" />
        </div>
      ),
      code: `<ProgressRing value={18} max={25} valueText="18 / 25" caption="Seats active" tone="success" size="lg" label="Seats active" />`,
    },
  ],
);

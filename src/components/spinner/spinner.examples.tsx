"use client";

import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Spinner } from "./spinner";

const SIZES = ["sm", "md", "lg"] as const;

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <span role="status" aria-label="Syncing" className="inline-flex items-center gap-1.5 text-body text-foreground-tertiary">
        <Spinner size="sm" label="" /> Syncing…
      </span>
    ),
    component: "Spinner",
    keyboard: ["The loading indicator adds no focus stop or keyboard action."],
    category: "feedback",
    status: "stable",
    description: "Indeterminate activity indicator for buttons and tiny inline waits.",
    whenToUse: [
      "Inside a Button while its action runs — pass `loading` to Button instead of placing one yourself.",
      "A tiny inline wait next to a value that is refreshing.",
    ],
    whenNotToUse: [
      "Page or panel loading — use Skeleton (layout-shaped placeholders) and the top progress bar.",
      "Progress you can measure — use a progress bar with a value.",
    ],
    tokens: ["foreground-tertiary"],
    related: ["Button", "Skeleton"],
    controls: {
      size: { type: "select", options: SIZES, default: "md" },
      label: { type: "text", default: "Loading", description: 'Accessible name; "" when a visible label explains the wait.' },
    },
    playground: ({ size, label }) => <Spinner size={size as (typeof SIZES)[number]} label={label} />,
  },
  [
    {
      name: "Sizes",
      description: "sm (14px) sits inside buttons; md (16px) inline; lg (24px) only in empty panels that wait on a single fetch.",
      render: () => (
        <ExampleMatrix label="Spinner sizes" rows={SIZES} columns={["Indicator"] as const}
          renderCell={(size) => <Spinner size={size} label={`Loading ${size}`} className="text-foreground-tertiary" />} />
      ),
      code: `<Spinner size="sm" />
<Spinner />
<Spinner size="lg" />`,
    },
    {
      name: "In a button",
      description: "Button owns its spinner: `loading` keeps the width and blocks presses.",
      render: () => <Button loading>Saving</Button>,
      code: `<Button loading>Saving</Button>`,
    },
    {
      name: "Inline with a label",
      description: 'When visible text explains the wait, pass `label=""` so screen readers do not hear it twice.',
      render: () => (
        <span className="inline-flex items-center gap-1.5 text-body text-foreground-tertiary">
          <Spinner size="sm" label="" /> Syncing with Tally…
        </span>
      ),
      code: `<span className="inline-flex items-center gap-1.5">
  <Spinner size="sm" label="" /> Syncing with Tally…
</span>`,
    },
  ],
);

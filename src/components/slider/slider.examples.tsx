"use client";

import { defineExamples } from "../../lib/examples";
import { Slider } from "./slider";

export const { meta, examples } = defineExamples(
  {
    preview: () => <Slider className="w-full" aria-label="Zoom" defaultValue={60} />,
    component: "Slider",
    category: "forms",
    status: "stable",
    description: "Drag along a 6px track with a cobalt fill; one thumb for a value, two for a range.",
    whenToUse: ["Approximate values where position matters more than the exact number (zoom, thresholds, filter ranges)."],
    whenNotToUse: ["Exact amounts, money or hours — use NumberField."],
    keyboard: ["Arrow keys — step", "Page Up / Page Down — big step", "Home / End — min / max"],
    tokens: ["primary", "background-active", "background-raised", "ring", "radius-pill"],
    related: ["NumberField"],
    controls: {
      value: { type: "number", default: 40, min: 0, max: 100 },
      step: { type: "number", default: 1, min: 1, max: 25 },
      showValue: { type: "boolean", default: true },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ value, step, showValue, disabled }) => (
      <Slider className="w-(--size-step-72) max-w-full" label="Zoom" defaultValue={value} step={step} showValue={showValue} isDisabled={disabled} />
    ),
  },
  [
    {
      name: "Single value",
      description: "Shows single value with Slider. Use it for approximate values where position matters more than the exact number (zoom, thresholds, filter ranges).",
      render: () => <Slider className="w-(--size-step-72) max-w-full" label="Confidence" showValue defaultValue={60} />,
      code: `<Slider label="Confidence" showValue value={value} onChange={setValue} />`,
    },
    {
      name: "Range",
      description: "Pass an array for one thumb per entry.",
      render: () => (
        <Slider
          className="w-(--size-step-72) max-w-full"
          label="Budget"
          showValue
          defaultValue={[2000, 8000]}
          min={0}
          max={10000}
          step={500}
          formatOptions={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
        />
      ),
      code: `<Slider label="Budget" defaultValue={[2000, 8000]} max={10000} step={500}
  formatOptions={{ style: "currency", currency: "EUR" }} showValue />`,
    },
    {
      name: "Pixels",
      description: "Write the value yourself with valueFormat when Intl.NumberFormat has no such unit, such as pixels.",
      render: () => <Slider className="w-(--size-step-72) max-w-full" label="Column width" showValue defaultValue={320} min={160} max={640} step={10} valueFormat={(value) => `${value} px`} />,
      code: `<Slider label="Column width" showValue defaultValue={320} min={160} max={640} step={10}
  valueFormat={(value) => \`\${value} px\`} />`,
    },
    {
      name: "Disabled",
      description: "Shows disabled with Slider. Use it for approximate values where position matters more than the exact number (zoom, thresholds, filter ranges).",
      render: () => <Slider className="w-(--size-step-72) max-w-full" aria-label="Level" defaultValue={30} isDisabled />,
      code: `<Slider aria-label="Level" defaultValue={30} isDisabled />`,
    },
  ],
);

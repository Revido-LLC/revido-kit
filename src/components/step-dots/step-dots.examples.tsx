"use client";

import { defineExamples } from "../../lib/examples";
import { StepDots, type StepDotsSize, type StepDotsVariant } from "./step-dots";

const VARIANTS: StepDotsVariant[] = ["dots", "lines"];
const SIZES: StepDotsSize[] = ["sm", "md"];

export const { meta, examples } = defineExamples(
  {
    preview: () => <StepDots count={4} defaultStep={2} />,
    component: "StepDots",
    category: "navigation",
    status: "beta",
    description: "Compact dot or line sequence indicator with roving-tabindex navigation and agent step control.",
    whenToUse: [
      "Onboarding carousels, feature walkthroughs, and multi-slide previews.",
      "Wrap with AgentStepDots when agents can jump directly to a one-based step.",
    ],
    whenNotToUse: [
      "Named multi-stage workflows — use Steps or TierStepper.",
      "Paginated tables or feeds — use Pagination or CursorPagination.",
    ],
    keyboard: [
      "ArrowLeft / ArrowRight — move between steps cleanly in LTR and RTL layouts.",
      "Home / End — jump to the first or last step.",
      "Enter / Space — activate the focused step.",
    ],
    tokens: ["primary", "background-active", "background-raised", "border", "foreground-quaternary", "ring", "shadow-card", "radius-pill"],
    related: ["Steps", "TierStepper", "Pagination"],
    controls: {
      variant: { type: "select", options: VARIANTS, default: "dots" },
      size: { type: "select", options: SIZES, default: "md" },
      framed: { type: "boolean", default: false },
      count: { type: "number", default: 4 },
      defaultStep: { type: "number", default: 2 },
    },
    playground: ({ variant, size, framed, count, defaultStep }) => (
      <StepDots variant={variant as StepDotsVariant} size={size as StepDotsSize} framed={framed} count={count} defaultStep={defaultStep} />
    ),
  },
  [
    {
      name: "Variants and framed",
      description: "Dots and lines across compact and default sizes, with an optional translucent framed pill.",
      render: () => (
        <div className="flex flex-col items-start gap-4">
          <StepDots count={4} defaultStep={2} />
          <StepDots count={4} defaultStep={2} variant="lines" />
          <StepDots count={4} defaultStep={1} size="sm" framed />
        </div>
      ),
      code: `<StepDots count={4} defaultStep={2} />\n<StepDots count={4} defaultStep={2} variant="lines" />\n<StepDots count={4} defaultStep={1} framed />`,
    },
    {
      name: "Named labels",
      description: "Per-step accessible labels describe slides or onboarding stages unambiguously.",
      render: () => (
        <StepDots count={3} defaultStep={2} stepLabels={["Connect workspace", "Configure webhooks", "Verify events"]} />
      ),
      code: `<StepDots count={3} defaultStep={2} stepLabels={["Connect workspace", "Configure webhooks", "Verify events"]} />`,
    },
  ],
);

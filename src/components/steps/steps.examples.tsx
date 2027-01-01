"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Steps } from "./steps";

const STEPS = [
  { id: "addresses", label: "Addresses" },
  { id: "parcels", label: "Parcels" },
  { id: "carrier", label: "Carrier" },
  { id: "review", label: "Review" },
] as const;

const STEP_IDS = STEPS.map((step) => step.id);

function BackNavigation() {
  const [current, setCurrent] = useState<string>("carrier");
  return <Steps steps={STEPS} currentStep={current} onStepPress={setCurrent} />;
}

export const { meta, examples } = defineExamples(
  {
    component: "Steps",
    samples: {
      Steps: `<Steps aria-label="Order" steps={[{ id: "address", label: "Address" }, { id: "payment", label: "Payment" }]} currentStep="payment" />`,
    },
    category: "navigation",
    status: "beta",
    description: "Horizontal wizard progress: done, current and next steps; collapses to the current step in narrow containers.",
    whenToUse: ["Multi-step forms and wizards (book a shipment, onboarding), above the step's body."],
    whenNotToUse: ["An assistant's live work log — use WorkSteps.", "An ordered value control — use TierStepper.", "Where a page sits — use Breadcrumbs.", "Sibling views — use Tabs."],
    keyboard: ["Tab — move between done steps (with `onStepPress`)", "Enter / Space — go back to that step"],
    tokens: ["primary", "primary-subtle", "primary-text", "border", "foreground-tertiary", "radius-pill"],
    related: ["WorkSteps", "Breadcrumbs", "Tabs"],
    preview: () => <Steps steps={STEPS} currentStep="parcels" />,
    controls: {
      currentStep: { type: "select", options: STEP_IDS, default: "parcels" },
    },
    playground: ({ currentStep }) => <Steps steps={STEPS} currentStep={currentStep} />,
  },
  [
    {
      name: "States",
      description: "Done steps show a check, the current step is highlighted and next steps are muted.",
      render: () => <Steps steps={STEPS} currentStep="carrier" />,
      code: `<Steps steps={steps} currentStep="carrier" />`,
    },
    {
      name: "Back to a done step",
      description: "`onStepPress` makes done steps pressable so the person can go back and change them.",
      render: () => <BackNavigation />,
      code: `<Steps steps={steps} currentStep={step} onStepPress={setStep} />`,
    },
    {
      name: "Narrow container",
      description: "Below 32rem only the current step keeps its label, with a Step 2 of 4 caption.",
      render: () => <div className="w-(--size-step-80) max-w-full"><Steps steps={STEPS} currentStep="parcels" /></div>,
      code: `<Steps steps={steps} currentStep="parcels" />`,
    },
    {
      name: "Narrow, long current label",
      description: "The current label shows in full at phone width; the other steps shrink to numbers.",
      render: () => <div className="w-(--size-step-80) max-w-full"><Steps steps={STEPS} currentStep="addresses" /></div>,
      code: `<Steps steps={steps} currentStep="addresses" />`,
    },
  ],
);

"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { TierStepper } from "./tier-stepper";

const sizes = [
  { value: "tiny", label: "Tiny" },
  { value: "small", label: "Small" },
  { value: "routine", label: "Routine" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
  { value: "extra_large", label: "Extra large" },
  { value: "huge", label: "Huge" },
] as const;

function SizeExample() {
  const [size, setSize] = useState<(typeof sizes)[number]["value"]>("large");
  return <TierStepper label="Size" size="lg" options={sizes} value={size} onChange={setSize} minReason="Tiny is the smallest size." maxReason="Huge is the largest size." description="was Medium · Changed" />;
}

export const { meta, examples } = defineExamples({
  component: "TierStepper",
  category: "forms",
  status: "beta",
  description: "A labelled spinbutton for an ordered set of named tiers, with visible reasons at its limits.",
  preview: () => <SizeExample />,
  whenToUse: ["Size and complexity tiers in a decision estimate."],
  whenNotToUse: ["Numeric quantities or currency — use NumberField.", "Unordered choices — use Select."],
  keyboard: ["Arrow Up / Right — next tier", "Arrow Down / Left — previous tier", "Home / End — first / last tier"],
  tokens: ["border", "foreground", "ring"],
  related: ["NumberField", "Switch"],
}, [
  { name: "Estimate size",
  description: "Shows estimate size with TierStepper. Use it for size and complexity tiers in a decision estimate.", render: () => <SizeExample />, code: '<TierStepper label="Size" size="lg" options={sizeTiers} value={size} onChange={setSize}\n  minReason="Tiny is the smallest size." maxReason="Huge is the largest size."\n  description="was Medium · Changed" />' },
]);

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

type Size = (typeof sizes)[number]["value"];

function SizeExample() {
  const [size, setSize] = useState<Size>("large");
  const [previous, setPrevious] = useState<Size | null>(null);
  const change = (next: Size) => { setPrevious(size); setSize(next); };
  const previousLabel = previous ? sizes.find((option) => option.value === previous)?.label : null;
  return <TierStepper label="Size" size="lg" options={sizes} value={size} onChange={change} minReason="Tiny is the smallest size." maxReason="Huge is the largest size." description={previousLabel ? `was ${previousLabel} · Changed` : "Use the arrows or keys to change the tier."} />;
}

function LimitsExample() {
  const [size, setSize] = useState<Size>("huge");
  return <TierStepper label="Size" size="lg" options={sizes} value={size} onChange={setSize} minReason="Tiny is the smallest size." maxReason="Huge is the largest size." />;
}

export const { meta, examples } = defineExamples({
  component: "TierStepper",
  samples: {
    TierStepper: `const [seats, setSeats] = useState(10);

<TierStepper
  label="Seats"
  value={seats}
  onChange={setSeats}
  options={[{ value: 5, label: "5 seats" }, { value: 10, label: "10 seats" }, { value: 25, label: "25 seats" }]}
  minReason="5 seats is the smallest plan"
  maxReason="Contact us for more than 25 seats"
/>`,
  },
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
  description: "Shows estimate size with TierStepper. Use it for size and complexity tiers in a decision estimate; the caption underneath reports the previous tier after a change.",
  render: () => <SizeExample />, code: '<TierStepper label="Size" size="lg" options={sizeTiers} value={size} onChange={setSize}\n  minReason="Tiny is the smallest size." maxReason="Huge is the largest size."\n  description="was Medium · Changed" />' },
  { name: "Limits",
  description: "At a limit the matching reason joins the caption block underneath the control, so the smallest and largest tiers explain why a direction is unavailable.",
  render: () => <LimitsExample />, code: '<TierStepper label="Size" size="lg" options={sizeTiers} value="huge" onChange={setSize}\n  minReason="Tiny is the smallest size." maxReason="Huge is the largest size." />' },
]);

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { PropertyNumber } from "./property-number";

function NumberDemo({ suffix = "SP", disabled = false, locale }: { suffix?: string; disabled?: boolean; locale?: string }) {
  const [value, setValue] = useState<number | null>(3.5);
  return <div className="w-28"><PropertyNumber label="Estimate" value={value} onChange={setValue} suffix={suffix} min={0} step={0.5} isDisabled={disabled} locale={locale} /></div>;
}

export const { meta, examples } = defineExamples(
  {
    component: "PropertyNumber", category: "forms", status: "beta",
    description: "Compact localized record number with a suffix, bounds, keyboard stepping and nullable clearing.",
    whenToUse: ["Estimate, actual effort, hours and quantities in a record rail."],
    whenNotToUse: ["IDs or phone numbers — use a text input.", "Full form fields — use NumberField."],
    keyboard: ["↑ / ↓ — step", "Type a localized number; blur commits", "Clear — return null"],
    tokens: ["background-sunken", "border", "ring", "foreground-tertiary", "radius-control", "size-control-compact"], related: ["NumberField", "PropertyField"],
    controls: { suffix: { type: "text", default: "SP" }, disabled: { type: "boolean", default: false }, locale: { type: "select", options: ["en-US", "nl-NL"], default: "en-US" } },
    playground: ({ suffix, disabled, locale }) => <NumberDemo suffix={suffix} disabled={disabled} locale={locale} />,
  },
  [
    { name: "Estimate and decimal comma", render: () => <div className="flex gap-2"><NumberDemo locale="en-US" /><NumberDemo locale="nl-NL" /></div>, code: `<PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} suffix="SP" min={0} step={0.5} />` },
    { name: "Disabled", render: () => <NumberDemo disabled />, code: `<PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} suffix="SP" isDisabled />` },
  ],
);

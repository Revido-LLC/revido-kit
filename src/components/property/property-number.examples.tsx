"use client";

import { Clock } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { Icon } from "../icon/icon";
import { PropertyField } from "./property-field";
import { PropertyNumber } from "./property-number";

interface NumberSettings { suffix: string; disabled: boolean; locale: string; min: number; max: number; step: number; empty: boolean; withPropertyIcon: boolean }
const DEFAULTS: NumberSettings = { suffix: "SP", disabled: false, locale: "en-US", min: 0, max: 40, step: 0.5, empty: false, withPropertyIcon: false };
function NumberDemo({ settings = DEFAULTS, initial = 3.5 }: { settings?: NumberSettings; initial?: number }) {
  const [value, setValue] = useState<number | null>(settings.empty ? null : initial);
  const field = <PropertyNumber label="Estimate" value={value} onChange={setValue} suffix={settings.suffix} min={settings.min} max={settings.max} step={settings.step} isDisabled={settings.disabled} locale={settings.locale} />;
  return <div className={settings.withPropertyIcon ? "w-(--size-step-48)" : "w-(--size-step-28)"}>{settings.withPropertyIcon ? <PropertyField label="Estimate" icon={<Icon as={Clock} tone="tertiary" />}>{field}</PropertyField> : field}</div>;
}
function numberCode(settings: NumberSettings, initial = 3.5): string {
  const field = `<PropertyNumber label="Estimate" value={estimate} onChange={setEstimate}\n      suffix=${JSON.stringify(settings.suffix)} min={${settings.min}} max={${settings.max}} step={${settings.step}}\n      locale=${JSON.stringify(settings.locale)} isDisabled={${settings.disabled}} />`;
  return `"use client";\nimport { useState } from "react";\nimport { Clock } from "lucide-react";\nimport { Icon, PropertyField, PropertyNumber } from "@revido/kit";\n\nexport default function Example() {\n  const [estimate, setEstimate] = useState<number | null>(${settings.empty ? "null" : initial});\n  return (\n    ${settings.withPropertyIcon ? `<PropertyField label="Estimate" icon={<Icon as={Clock} tone="tertiary" />}>\n      ${field}\n    </PropertyField>` : field}\n  );\n}`;
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <NumberDemo />,
    component: "PropertyNumber", category: "forms", status: "stable",
    description: "28px localized record number with suffix, bounds, stepping and nullable clearing; add property icons through PropertyField.",
    whenToUse: ["Estimate, actual effort, hours and quantities in a record rail.", "Numbers have no option leading or icon prop. Wrap in PropertyField with icon for a labelled visual. Clearing returns null; zero remains zero; locale defaults to KitProvider."],
    whenNotToUse: ["IDs or phone numbers — use a text input.", "Full form fields — use NumberField."],
    keyboard: ["↑ / ↓ — step", "Type a localized number; blur commits", "Clear — return null"],
    tokens: ["background-sunken", "border", "ring", "foreground-tertiary", "radius-control", "size-control-compact"], related: ["NumberField", "PropertyField"],
    controls: {
      suffix: { type: "text", default: "SP" }, locale: { type: "select", options: ["en-US", "nl-NL"], default: "en-US" },
      min: { type: "number", default: 0 }, max: { type: "number", default: 40 }, step: { type: "number", default: 0.5, min: 0.1, step: 0.1 },
      empty: { type: "boolean", default: false }, withPropertyIcon: { type: "boolean", default: false }, disabled: { type: "boolean", default: false },
    },
    playground: (settings) => <NumberDemo key={String(settings.empty)} settings={settings} />,
    playgroundCode: (settings) => numberCode(settings),
  },
  [
    { name: "Suffix and bounds",
    description: "Shows suffix and bounds with PropertyNumber. Use it for estimate, actual effort, hours and quantities in a record rail.", render: () => <NumberDemo />, code: numberCode(DEFAULTS) },
    { name: "Decimal comma",
    description: "Shows decimal comma with PropertyNumber. Use it for estimate, actual effort, hours and quantities in a record rail.", render: () => <NumberDemo settings={{ ...DEFAULTS, locale: "nl-NL", suffix: "h", max: 8 }} />, code: numberCode({ ...DEFAULTS, locale: "nl-NL", suffix: "h", max: 8 }) },
    { name: "Empty and zero", description: "Clear the input to return null. A zero estimate stays visible.", render: () => <ExampleMatrix label="PropertyNumber states" rows={["Empty", "Zero"] as const} columns={["Estimate"] as const}
      renderCell={(state) => <NumberDemo settings={{ ...DEFAULTS, empty: state === "Empty" }} initial={0} />} />, code: numberCode({ ...DEFAULTS, empty: true }) },
    { name: "Property icon in the label",
    description: "Shows property icon in the label with PropertyNumber. Use it for estimate, actual effort, hours and quantities in a record rail.", render: () => <NumberDemo settings={{ ...DEFAULTS, withPropertyIcon: true }} />, code: numberCode({ ...DEFAULTS, withPropertyIcon: true }) },
    { name: "Disabled",
    description: "Shows disabled with PropertyNumber. Use it for estimate, actual effort, hours and quantities in a record rail.", render: () => <NumberDemo settings={{ ...DEFAULTS, disabled: true }} />, code: numberCode({ ...DEFAULTS, disabled: true }) },

    {
      name: "Hours logged",
      description: "Spell out the unit in the suffix when a bare number could mean hours, days or points.",
      render: () => <PropertyNumber label="Hours logged" value={6} suffix="hours" onChange={() => {}} />,
      code: "import { useState } from \"react\";\nimport { PropertyNumber } from \"@revido/kit\";\nexport default function HoursLogged() {\n  const [value, setValue] = useState<number | null>(6);\n  return <PropertyNumber label=\"Hours logged\" value={value} suffix=\"hours\" onChange={setValue} />;\n}",
    },
  ],
);

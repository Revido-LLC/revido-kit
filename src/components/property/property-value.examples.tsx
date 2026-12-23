"use client";

import { Clock } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { Icon } from "../icon/icon";
import type { OptionLeading } from "../option/option";
import { PropertyValue } from "./property-value";

const VALUE_IMPORT = 'import { Icon, PropertyValue } from "@revido/kit";';

const KINDS = ["plain", "icon", "status", "priority", "avatar", "company", "color"] as const;
const VISUALS: Record<(typeof KINDS)[number], { label: string; leading?: OptionLeading; code?: string }> = {
  plain: { label: "12.5 SP" },
  icon: { label: "2h 30m", leading: { kind: "icon", icon: <Icon as={Clock} tone="tertiary" /> }, code: '{ kind: "icon", icon: <Icon as={Clock} tone="tertiary" /> }' },
  status: { label: "In progress", leading: { kind: "status", category: "in-progress" }, code: '{ kind: "status", category: "in-progress" }' },
  priority: { label: "High", leading: { kind: "priority", level: "high" }, code: '{ kind: "priority", level: "high" }' },
  avatar: { label: "Ana Costa", leading: { kind: "avatar", name: "Ana Costa" }, code: '{ kind: "avatar", name: "Ana Costa" }' },
  company: { label: "Revido", leading: { kind: "avatar", name: "Revido", shape: "company" }, code: '{ kind: "avatar", name: "Revido", shape: "company" }' },
  color: { label: "Design", leading: { kind: "color", color: "var(--primary)" }, code: '{ kind: "color", color: "var(--primary)" }' },
};
function valueCode(kind: string, value: string): string {
  const visual = VISUALS[kind as (typeof KINDS)[number]];
  return `import { Clock } from "lucide-react";\nimport { Icon, PropertyValue } from "@revido/kit";\n\nexport default function Example() {\n  return <PropertyValue${visual.code ? ` leading={${visual.code}}` : ""}>{${JSON.stringify(value)}}</PropertyValue>;\n}`;
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <PropertyValue icon={<Icon as={Clock} tone="tertiary" />}>2h 30m</PropertyValue>,
    component: "PropertyValue", category: "data-display", status: "stable",
    description: "Quiet read-only property pill with tabular numerals, an optional icon, or any shared Option leading visual.",
    whenToUse: ["Computed values and facts in a record rail.", "leading takes precedence over icon. Use status, priority, avatar, company, color or custom icon without making the value interactive."],
    whenNotToUse: ["Editable numbers — use PropertyNumber.", "Editable choices — use PropertySelect."],
    keyboard: ["Read-only; adds no tab stop"],
    tokens: ["background-sunken", "foreground-secondary", "foreground-tertiary", "radius-control", "size-control-compact"], related: ["Option", "PropertyNumber", "PropertyField"],
    controls: { kind: { type: "select", options: KINDS, default: "icon" }, value: { type: "text", default: "2h 30m" } },
    playground: ({ kind, value }) => <PropertyValue leading={VISUALS[kind as (typeof KINDS)[number]].leading}>{value}</PropertyValue>,
    playgroundCode: ({ kind, value }) => valueCode(kind, value),
  },
  [
    { name: "Plain facts and property icon",
    description: "Shows plain facts and property icon with PropertyValue. Use it for computed values and facts in a record rail.", render: () => <ExampleMatrix label="PropertyValue property visuals" rows={["Plain", "Icon"] as const} columns={["Value"] as const}
      renderCell={(visual) => visual === "Plain" ? <PropertyValue>12.5 SP</PropertyValue> : <PropertyValue icon={<Icon as={Clock} tone="tertiary" />}>2h 30m</PropertyValue>} />, code: `import { Clock } from "lucide-react";
${VALUE_IMPORT}
export default function Example() {
  return <>
    <PropertyValue>12.5 SP</PropertyValue>
    <PropertyValue icon={<Icon as={Clock} tone="tertiary" />}>2h 30m</PropertyValue>
  </>;
}` },
    { name: "Every value visual",
    description: "Shows every value visual with PropertyValue. Use it for computed values and facts in a record rail.", render: () => <ExampleMatrix label="PropertyValue leading visuals" rows={KINDS.filter((kind) => kind !== "plain")} columns={["Value"] as const}
      renderCell={(kind) => <PropertyValue leading={VISUALS[kind].leading}>{VISUALS[kind].label}</PropertyValue>} />, code: `import { Clock } from "lucide-react";
${VALUE_IMPORT}
export default function Example() {
  return <>
    <PropertyValue leading={{ kind: "status", category: "in-progress" }}>In progress</PropertyValue>
    <PropertyValue leading={{ kind: "priority", level: "high" }}>High</PropertyValue>
    <PropertyValue leading={{ kind: "avatar", name: "Ana Costa" }}>Ana Costa</PropertyValue>
    <PropertyValue leading={{ kind: "avatar", name: "Revido", shape: "company" }}>Revido</PropertyValue>
    <PropertyValue leading={{ kind: "color", color: "var(--primary)" }}>Design</PropertyValue>
    <PropertyValue leading={{ kind: "icon", icon: <Icon as={Clock} tone="tertiary" /> }}>2h 30m</PropertyValue>
  </>;
}` },
    { name: "Leading precedence",
    description: "Shows leading precedence with PropertyValue. Use it for computed values and facts in a record rail.", render: () => <PropertyValue icon={<Icon as={Clock} />} leading={{ kind: "status", category: "done" }}>Done</PropertyValue>, code: `import { Clock } from "lucide-react";
${VALUE_IMPORT}
export default function Example() {
  return <PropertyValue icon={<Icon as={Clock} />} leading={{ kind: "status", category: "done" }}>Done</PropertyValue>;
}` },
    { name: "Centred icon, text and unit",
    description: "The leading visual, the value and its unit share one centred line, so a mixed value such as a status icon plus '2h 30m' stays optically level.", render: () => <div className="flex flex-col items-start gap-2"><PropertyValue leading={{ kind: "status", category: "in-progress" }} unit="SP">7</PropertyValue><PropertyValue icon={<Icon as={Clock} tone="tertiary" />}>2h 30m</PropertyValue></div>, code: `import { Clock } from "lucide-react";
${VALUE_IMPORT}
export default function Example() {
  return <>
    <PropertyValue leading={{ kind: "status", category: "in-progress" }} unit="SP">7</PropertyValue>
    <PropertyValue icon={<Icon as={Clock} tone="tertiary" />}>2h 30m</PropertyValue>
  </>;
}` },
    { name: "No value yet",
    description: "Shows no value yet with PropertyValue. Use it for computed values and facts in a record rail.", render: () => <PropertyValue>—</PropertyValue>, code: `import { PropertyValue } from "@revido/kit";
const actual: number | null = null;
export default function Example() {
  return <PropertyValue>{actual ?? "—"}</PropertyValue>;
}` },

    {
      name: "Plain text value",
      description: "Show a fact that people can read here but have to change somewhere else.",
      render: () => <PropertyValue>Harbor Studio</PropertyValue>,
      code: `import { PropertyValue } from "@revido/kit";
export default function ProjectClient() {
  return <PropertyValue>Harbor Studio</PropertyValue>;
}`,
    },
  ],
);

"use client";

import { Receipt } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { Icon } from "../icon/icon";
import { PropertyField } from "./property-field";
import { PropertyToggle } from "./property-toggle";

const RAIL_IMPORT = 'import { Icon, PropertyField, PropertyToggle } from "@revido/kit";';

function ToggleDemo({ selected = false, disabled = false, withIcon = true, reason = "Only finance can change billing" }: { selected?: boolean; disabled?: boolean; withIcon?: boolean; reason?: string }) {
  const [value, setValue] = useState(selected);
  return <PropertyToggle label="Billable" icon={withIcon ? <Icon as={Receipt} tone="tertiary" /> : undefined} isSelected={value} onChange={setValue} isDisabled={disabled} disabledReason={reason} />;
}
function toggleCode(selected: boolean, disabled: boolean, withIcon: boolean, reason: string): string {
  return `"use client";\nimport { useState } from "react";\nimport { Receipt } from "lucide-react";\nimport { Icon, PropertyToggle } from "@revido/kit";\n\nexport default function Example() {\n  const [billable, setBillable] = useState(${selected});\n  return <PropertyToggle label="Billable"${withIcon ? ' icon={<Icon as={Receipt} tone="tertiary" />}' : ""}\n    isSelected={billable} onChange={setBillable}\n    isDisabled={${disabled}} disabledReason=${JSON.stringify(reason)} />;\n}`;
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <ToggleDemo selected />,
    component: "PropertyToggle", category: "forms", status: "stable",
    description: "Bordered 28px pressed-pill or a Switch inside PropertyField for an immediate boolean record property, with an optional icon and focusable disabled explanation.",
    whenToUse: ["Boolean property-bar chips; use PropertyField to render a rail Switch.", "icon identifies the property in both states. A boolean has no options or option leading."],
    whenNotToUse: ["Form submission — use Checkbox.", "Standalone settings — use Switch."],
    keyboard: ["Enter / Space — toggle", "Tab — focus and read a disabled reason"],
    tokens: ["secondary", "primary-subtle", "primary-text", "ring", "size-control-compact"], related: ["PropertyField", "Switch"],
    controls: { selected: { type: "boolean", default: false }, withIcon: { type: "boolean", default: true }, disabled: { type: "boolean", default: false }, disabledReason: { type: "text", default: "Only finance can change billing" } },
    playground: ({ selected, disabled, withIcon, disabledReason }) => <ToggleDemo key={String(selected)} selected={selected} disabled={disabled} withIcon={withIcon} reason={disabledReason} />,
    playgroundCode: ({ selected, disabled, withIcon, disabledReason }) => toggleCode(selected, disabled, withIcon, disabledReason),
  },
  [
    { name: "Off and on with icons",
    description: "Shows off and on with icons with PropertyToggle. Use it for boolean property-bar chips; use PropertyField to render a rail Switch.", render: () => <ExampleMatrix label="PropertyToggle states" rows={["Off", "On"] as const} columns={["Billable"] as const}
      renderCell={(state) => <ToggleDemo selected={state === "On"} />} />, code: toggleCode(false, false, true, "Only finance can change billing") },
    { name: "Text only",
    description: "Shows text only with PropertyToggle. Use it for boolean property-bar chips; use PropertyField to render a rail Switch.", render: () => <ToggleDemo withIcon={false} />, code: toggleCode(false, false, false, "") },
    { name: "Uncontrolled default pressed",
    description: "Omitting isSelected lets the chip own its pressed state; the same switch visuals flip between off and on when clicked.", render: () => <div className="flex items-center gap-2"><PropertyToggle label="Billable" defaultPressed icon={<Icon as={Receipt} tone="tertiary" />} /><PropertyToggle label="Archived" /></div>, code: `"use client";
import { Receipt } from "lucide-react";
${RAIL_IMPORT}
export default function Example() {
  return <PropertyToggle label="Billable" defaultPressed icon={<Icon as={Receipt} tone="tertiary" />} />;
}` },
    { name: "Disabled with reason",
    description: "Shows disabled with reason with PropertyToggle. Use it for boolean property-bar chips; use PropertyField to render a rail Switch.", render: () => <ToggleDemo selected disabled />, code: toggleCode(true, true, true, "Only finance can change billing") },
    { name: "Labelled property rail",
    description: "Shows labelled property rail with PropertyToggle. Use it for boolean property-bar chips; use PropertyField to render a rail Switch.", render: () => <PropertyField label="Billing" layout="row"><ToggleDemo selected /></PropertyField>, code: `"use client";
import { useState } from "react";
import { Receipt } from "lucide-react";
${RAIL_IMPORT}
export default function Example() {
  const [billable, setBillable] = useState(true);
  return <PropertyField label="Billing" layout="row">
    <PropertyToggle label="Billable" icon={<Icon as={Receipt} tone="tertiary" />} isSelected={billable} onChange={setBillable} />
  </PropertyField>;
}` },

    {
      name: "Share with the client",
      description: "Use a toggle for a yes or no property that takes effect as soon as it is pressed.",
      render: () => <PropertyToggle label="Visible to client" isSelected onChange={() => {}} />,
      code: "import { useState } from \"react\";\nimport { PropertyToggle } from \"@revido/kit\";\nexport default function ClientVisibility() {\n  const [selected, setSelected] = useState(true);\n  return <PropertyToggle label=\"Visible to client\" isSelected={selected} onChange={setSelected} />;\n}",
    },
  ],
);

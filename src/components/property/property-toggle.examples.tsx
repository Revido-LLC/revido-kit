import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { PropertyToggle } from "./property-toggle";

function ToggleDemo({ selected = false, disabled = false }: { selected?: boolean; disabled?: boolean }) {
  const [value, setValue] = useState(selected);
  return <PropertyToggle label="Billable" isSelected={value} onChange={setValue} isDisabled={disabled} disabledReason="Only finance can change billing" />;
}

export const { meta, examples } = defineExamples(
  {
    component: "PropertyToggle", category: "forms", status: "beta",
    description: "28px pressed-pill toggle for an immediate record property, with focusable disabled reasons.",
    whenToUse: ["Boolean properties such as Billable in a record rail."],
    whenNotToUse: ["Form submission — use Checkbox.", "Standalone settings — use Switch."],
    keyboard: ["Enter / Space — toggle", "Tab — focus and read a disabled reason"],
    tokens: ["secondary", "primary-subtle", "primary-text", "ring", "size-control-compact"], related: ["PropertyField", "Switch"],
    controls: { selected: { type: "boolean", default: false }, disabled: { type: "boolean", default: false } },
    playground: ({ selected, disabled }) => <ToggleDemo key={String(selected)} selected={selected} disabled={disabled} />,
  },
  [
    { name: "Off and on", render: () => <div className="flex gap-2"><ToggleDemo /><ToggleDemo selected /></div>, code: `<PropertyToggle label="Billable" isSelected={billable} onChange={setBillable} />` },
    { name: "Disabled with reason", render: () => <ToggleDemo selected disabled />, code: `<PropertyToggle label="Billable" isSelected={billable} onChange={setBillable} isDisabled disabledReason="Only finance can change billing" />` },
  ],
);

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { PropertyField } from "./property-field";
import { PropertyNumber } from "./property-number";

const LAYOUTS = ["stacked", "row"] as const;
function FieldDemo({ layout = "stacked", adornment = false }: { layout?: "stacked" | "row"; adornment?: boolean }) {
  const [value, setValue] = useState<number | null>(3.5);
  return <div className="w-64"><PropertyField label="Estimate" layout={layout} labelAdornment={adornment ? <span className="text-foreground-quaternary">Optional</span> : undefined}><PropertyNumber label="Estimate" value={value} onChange={setValue} suffix="SP" /></PropertyField></div>;
}

export const { meta, examples } = defineExamples(
  {
    component: "PropertyField", category: "forms", status: "beta",
    description: "Quiet uppercase property label with a real control association, stacked or in a compact row.",
    whenToUse: ["Label a control in a record's property rail."],
    whenNotToUse: ["Conventional form labels — use FieldLabel.", "Section headings — use Disclosure."],
    keyboard: ["Tab — focus the associated control"],
    tokens: ["foreground-tertiary", "font-size-2xs"], related: ["PropertyGrid", "PropertyNumber"],
    controls: { layout: { type: "select", options: LAYOUTS, default: "stacked" }, adornment: { type: "boolean", default: false } },
    playground: ({ layout, adornment }) => <FieldDemo layout={layout as (typeof LAYOUTS)[number]} adornment={adornment} />,
  },
  [
    { name: "Stacked label", render: () => <FieldDemo />, code: `<PropertyField label="Estimate"><PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} suffix="SP" /></PropertyField>` },
    { name: "Compact row", render: () => <FieldDemo layout="row" adornment />, code: `<PropertyField label="Estimate" layout="row" labelAdornment={<span>Optional</span>}>
  <PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} />
</PropertyField>` },
  ],
);

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { PropertyField, PropertyGrid } from "./property-field";
import { PropertyNumber } from "./property-number";
import { PropertyToggle } from "./property-toggle";

function GridDemo({ columns = 2 }: { columns?: 1 | 2 }) {
  const [estimate, setEstimate] = useState<number | null>(3.5);
  const [actual, setActual] = useState<number | null>(2.5);
  const [billable, setBillable] = useState(true);
  return <div className="w-64"><PropertyGrid columns={columns}>
    <PropertyField label="Estimate"><PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} suffix="SP" /></PropertyField>
    <PropertyField label="Actual"><PropertyNumber label="Actual" value={actual} onChange={setActual} suffix="SP" /></PropertyField>
    <PropertyField label="Billing" span={columns}><PropertyToggle label="Billable" isSelected={billable} onChange={setBillable} /></PropertyField>
  </PropertyGrid></div>;
}

export const { meta, examples } = defineExamples(
  {
    component: "PropertyGrid", category: "layout", status: "beta",
    description: "One or two tightly spaced columns of record property fields with spanning rows.",
    whenToUse: ["Tracking and metadata groups in a record property rail."],
    whenNotToUse: ["Page layout — use Page.", "Long data-entry forms — use a regular form layout."],
    keyboard: ["Tab — move through child controls in reading order"],
    tokens: ["spacing"], related: ["PropertyField", "Disclosure"],
    controls: { columns: { type: "select", options: ["1", "2"], default: "2" } },
    playground: ({ columns }) => <GridDemo columns={columns === "1" ? 1 : 2} />,
  },
  [
    { name: "Tracking grid", render: () => <GridDemo />, code: `<PropertyGrid columns={2}>
  <PropertyField label="Estimate">{estimateControl}</PropertyField>
  <PropertyField label="Actual">{actualControl}</PropertyField>
  <PropertyField label="Billing" span={2}>{billingControl}</PropertyField>
</PropertyGrid>` },
    { name: "Single column", render: () => <GridDemo columns={1} />, code: `<PropertyGrid columns={1}>{fields}</PropertyGrid>` },
  ],
);

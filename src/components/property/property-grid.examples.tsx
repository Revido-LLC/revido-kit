"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { PropertyField, PropertyGrid } from "./property-field";
import { PropertyNumber } from "./property-number";
import { PropertyToggle } from "./property-toggle";
import { PropertyValue } from "./property-value";

function GridDemo({ columns = 2, preview = false }: { columns?: 1 | 2; preview?: boolean }) {
  const [estimate, setEstimate] = useState<number | null>(3.5);
  const [actual, setActual] = useState<number | null>(2.5);
  const [billable, setBillable] = useState(true);
  return <div className="w-(--size-step-64)"><PropertyGrid columns={columns}>
    <PropertyField label="Estimate" layout={preview ? "stacked" : "row"}><PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} suffix="SP" /></PropertyField>
    <PropertyField label="Actual" layout={preview ? "stacked" : "row"}><PropertyNumber label="Actual" value={actual} onChange={setActual} suffix="SP" /></PropertyField>
    {!preview ? <PropertyField label="Billing" span={columns}><PropertyToggle label="Billable" isSelected={billable} onChange={setBillable} /></PropertyField> : null}
  </PropertyGrid></div>;
}

function gridCode(columns: 1 | 2): string {
  return `"use client";\nimport { useState } from "react";\nimport { PropertyField, PropertyGrid, PropertyNumber, PropertyToggle } from "@revido/kit";

export default function TrackingProperties() {
  const [estimate, setEstimate] = useState<number | null>(3.5);
  const [actual, setActual] = useState<number | null>(2.5);
  const [billable, setBillable] = useState(true);
  return <PropertyGrid columns={${columns}}>
    <PropertyField label="Estimate"><PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} suffix="SP" /></PropertyField>
    <PropertyField label="Actual"><PropertyNumber label="Actual" value={actual} onChange={setActual} suffix="SP" /></PropertyField>
    <PropertyField label="Billing" span={${columns}}><PropertyToggle label="Billable" isSelected={billable} onChange={setBillable} /></PropertyField>
  </PropertyGrid>;
}`;
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <GridDemo preview />,
    component: "PropertyGrid", category: "layout", status: "stable",
    description: "One or two tightly spaced columns of record property fields; two become one where they do not fit. In a RecordDrawer rail, every grid shares the drawer's token-backed label track.",
    whenToUse: ["RecordDrawer rail placement automatically keeps one shared property label track, including existing two-column callers and direct field selects.", "Tracking and metadata groups in a record property rail."],
    whenNotToUse: ["Page layout — use Page.", "Long data-entry forms — use a regular form layout."],
    keyboard: ["Tab — move through child controls in reading order"],
    tokens: ["spacing"], related: ["PropertyField", "Disclosure"],
    controls: { columns: { type: "select", options: ["1", "2"], default: "2" } },
    playground: ({ columns }) => <GridDemo columns={columns === "1" ? 1 : 2} />,
    playgroundCode: ({ columns }) => gridCode(columns === "1" ? 1 : 2),
  },
  [
    { name: "Tracking grid",
    description: "Shows tracking grid with PropertyGrid. Use it for recordSection rail placement automatically keeps a single property column, including existing two-column callers.", render: () => <GridDemo />, code: gridCode(2) },
    { name: "Single column",
    description: "Shows single column with PropertyGrid. Use it for recordSection rail placement automatically keeps a single property column, including existing two-column callers.", render: () => <GridDemo columns={1} />, code: gridCode(1) },

    {
      name: "Estimate beside its owner",
      description: "Mix editable and read-only properties in one grid; the labels and values still line up.",
      render: () => (
        <PropertyGrid>
          <PropertyField label="Estimate"><PropertyNumber label="Estimate" value={3} onChange={() => {}} /></PropertyField>
          <PropertyField label="Owner"><PropertyValue>Marco Silva</PropertyValue></PropertyField>
        </PropertyGrid>
      ),
      code: "import { useState } from \"react\";\nimport { PropertyGrid, PropertyField, PropertyNumber, PropertyValue } from \"@revido/kit\";\nexport default function TaskEstimate() {\n  const [value, setValue] = useState<number | null>(3);\n  return <PropertyGrid>\n    <PropertyField label=\"Estimate\"><PropertyNumber label=\"Estimate\" value={value} onChange={setValue} /></PropertyField>\n    <PropertyField label=\"Owner\"><PropertyValue>Marco Silva</PropertyValue></PropertyField>\n  </PropertyGrid>;\n}",
    },
  ],
);

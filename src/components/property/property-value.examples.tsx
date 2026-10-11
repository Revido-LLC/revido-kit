import { Clock } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { PropertyValue } from "./property-value";

export const { meta, examples } = defineExamples(
  {
    component: "PropertyValue", category: "data-display", status: "beta",
    description: "Quiet read-only property pill with tabular numerals and an optional decorative icon.",
    whenToUse: ["Computed values and facts in a record's property rail."],
    whenNotToUse: ["Editable numbers — use PropertyNumber.", "Editable choices — use PropertySelect."],
    keyboard: ["Read-only; adds no tab stop"],
    tokens: ["background-sunken", "foreground-secondary", "foreground-tertiary", "radius-control", "size-control-compact"], related: ["PropertyNumber", "PropertyField"],
    controls: { value: { type: "text", default: "12.5 SP" }, withIcon: { type: "boolean", default: true } },
    playground: ({ value, withIcon }) => <PropertyValue icon={withIcon ? <Clock /> : undefined}>{value}</PropertyValue>,
  },
  [
    { name: "Facts", render: () => <div className="flex gap-2"><PropertyValue>12.5 SP</PropertyValue><PropertyValue icon={<Clock />}>2h 30m</PropertyValue></div>, code: `<PropertyValue>12.5 SP</PropertyValue>
<PropertyValue icon={<Clock />}>2h 30m</PropertyValue>` },
    { name: "No value yet", render: () => <PropertyValue>—</PropertyValue>, code: `<PropertyValue>{value ?? "—"}</PropertyValue>` },
  ],
);

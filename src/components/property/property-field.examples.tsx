"use client";

import { Clock, UserPlus } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { RecordSection } from "../record-drawer/record-section";
import { PropertyValue } from "./property-value";
import { Icon } from "../icon/icon";
import { Input } from "../input/input";
import { personOption } from "../option/option";
import { PropertyField, PropertyGrid } from "./property-field";
import { PropertyNumber } from "./property-number";
import { PropertySelect } from "./property-select";

const ASSIGNEE_IMPORT = 'import { Icon, PropertyField, PropertySelect, personOption } from "@revido/kit";';

function FieldDemo({ layout = "row", adornment = false, withIcon = true }: { layout?: "stacked" | "row"; adornment?: boolean; withIcon?: boolean }) {
  const [value, setValue] = useState<number | null>(3.5);
  return <div className="w-full max-w-(--size-step-72)"><PropertyField label="Estimate" layout={layout} icon={withIcon ? <Icon as={Clock} tone="tertiary" /> : undefined} labelAdornment={adornment ? <span>Optional</span> : undefined}><PropertyNumber label="Estimate" value={value} onChange={setValue} suffix="SP" /></PropertyField></div>;
}
function AssigneeField() {
  const [value, setValue] = useState<string | null>("ana");
  return <div className="w-(--size-step-72) max-w-full"><PropertyField label="Assignee" layout="row" icon={<Icon as={UserPlus} tone="tertiary" />}><PropertySelect label="Assignee" searchable options={[personOption({ id: "ana", name: "Ana Costa", email: "ana@trailhead.example", role: "Developer" })]} value={value} onChange={setValue} allowNone noneLabel="Unassigned" /></PropertyField></div>;
}
function fieldCode(layout: string, adornment: boolean, withIcon: boolean): string {
  return `"use client";\nimport { useState } from "react";\nimport { Clock } from "lucide-react";\nimport { Icon, PropertyField, PropertyNumber } from "@revido/kit";\n\nexport default function Example() {\n  const [estimate, setEstimate] = useState<number | null>(3.5);\n  return (\n    <PropertyField label="Estimate" layout=${JSON.stringify(layout)}${withIcon ? ' icon={<Icon as={Clock} tone="tertiary" />}' : ""}${adornment ? " labelAdornment={<span>Optional</span>}" : ""}>\n      <PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} suffix="SP" />\n    </PropertyField>\n  );\n}`;
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <FieldDemo />,
    component: "PropertyField", category: "forms", status: "stable",
    description: "Associated property label and value. Rail groups share a content-sized label column capped at 40% / 7rem, giving values the remaining width; long values wrap or expose their complete text.",
    whenToUse: ["Label a control in a record rail. icon belongs to the label; the child's leading belongs to its value.", "Use span 2 inside a two-column PropertyGrid; htmlFor associates controls outside the property family."],
    whenNotToUse: ["Uppercase labels or custom field grids in a rail — keep sentence case and the shared label column.", "Conventional form labels — use FieldLabel.", "Section headings — use Disclosure."],
    keyboard: ["Tab — focus the associated control"],
    tokens: ["foreground-tertiary", "font-size-xs"], related: ["PropertyGrid", "PropertyNumber", "PropertySelect"],
    controls: { layout: { type: "select", options: ["stacked", "row"], default: "row" }, adornment: { type: "boolean", default: false }, withIcon: { type: "boolean", default: true } },
    playground: ({ layout, adornment, withIcon }) => <FieldDemo layout={layout as "stacked" | "row"} adornment={adornment} withIcon={withIcon} />,
    playgroundCode: ({ layout, adornment, withIcon }) => fieldCode(layout, adornment, withIcon),
  },
  [
    { name: "Stacked label and property icon",
    description: "Shows stacked label and property icon with PropertyField. Use it for label a control in a record rail. icon belongs to the label; the child's leading belongs to its value.", render: () => <FieldDemo layout="stacked" />, code: fieldCode("stacked", false, true) },
    { name: "Compact row and adornment",
    description: "Shows compact row and adornment with PropertyField. Use it for label a control in a record rail. icon belongs to the label; the child's leading belongs to its value.", render: () => <FieldDemo layout="row" adornment withIcon={false} />, code: fieldCode("row", true, false) },
    { name: "Optional and empty placeholder",
    description: "The label keeps its weight while the Optional hint and an empty value step back to the muted placeholder tone.", render: () => <div className="flex w-full max-w-(--size-step-72) flex-col gap-2"><PropertyField label="Due date" labelAdornment={<span>Optional</span>}><PropertyValue isEmpty>Add a date</PropertyValue></PropertyField><PropertyField label="Owner"><PropertyValue>Ana Costa</PropertyValue></PropertyField></div>, code: `import { PropertyField, PropertyValue } from "@revido/kit";
export default function Example() {
  return <>
    <PropertyField label="Due date" labelAdornment={<span>Optional</span>}><PropertyValue isEmpty>Add a date</PropertyValue></PropertyField>
    <PropertyField label="Owner"><PropertyValue>Ana Costa</PropertyValue></PropertyField>
  </>;
}` },
    { name: "Property icon and value avatar", description: "The label's user icon and the selected person's avatar have different roles.", render: () => <AssigneeField />, code: `"use client";
import { useState } from "react";
import { UserPlus } from "lucide-react";
${ASSIGNEE_IMPORT}
const people = [personOption({ id: "ana", name: "Ana Costa" })];
export default function Example() {
  const [assignee, setAssignee] = useState<string | null>("ana");
  return <PropertyField label="Assignee" layout="row" icon={<Icon as={UserPlus} tone="tertiary" />}>
    <PropertySelect label="Assignee" searchable options={people} value={assignee} onChange={setAssignee} allowNone noneLabel="Unassigned" />
  </PropertyField>;
}` },
    { name: "Narrow property rail", description: "Labels share one bounded column while longer values wrap with their complete text available.", render: () => <div className="w-(--size-step-72) max-w-full px-4"><RecordSection title="Tracking" placement="rail"><PropertyGrid><PropertyField label="Review"><PropertyValue>Review discrepancy before QA</PropertyValue></PropertyField><PropertyField label="Video recording link"><PropertyValue>Add a recording of the review</PropertyValue></PropertyField></PropertyGrid></RecordSection></div>, code: 'import { RecordSection, PropertyGrid, PropertyField, PropertyValue } from "@revido/kit";\nexport default function Example() { return <RecordSection title="Tracking" placement="rail"><PropertyGrid><PropertyField label="Review"><PropertyValue>Review discrepancy before QA</PropertyValue></PropertyField></PropertyGrid></RecordSection>; }' },
    { name: "Spanning and explicit control association",
    description: "Shows spanning and explicit control association with PropertyField. Use it for label a control in a record rail. icon belongs to the label; the child's leading belongs to its value.", render: () => <div className="w-(--size-step-72) max-w-full"><PropertyGrid columns={2}><PropertyField label="Reference" htmlFor="property-example-reference" span={2} labelAdornment={<span>Optional</span>}><Input id="property-example-reference" defaultValue="REV-42" /></PropertyField></PropertyGrid></div>, code: `import { Input, PropertyField, PropertyGrid } from "@revido/kit";
export default function Example() {
  return <PropertyGrid columns={2}>
    <PropertyField label="Reference" htmlFor="reference" span={2} labelAdornment={<span>Optional</span>}>
      <Input id="reference" defaultValue="REV-42" />
    </PropertyField>
  </PropertyGrid>;
}` },

    {
      name: "Editable text property",
      description: "Put any Kit input inside PropertyField to line it up with the other properties in a rail. Match htmlFor to the input's id so the label names it.",
      render: () => <PropertyField label="Billing contact" htmlFor="property-example-billing-contact"><Input id="property-example-billing-contact" defaultValue="Priya Nair" /></PropertyField>,
      code: `import { PropertyField, Input } from "@revido/kit";
export default function BillingContact() {
  return <PropertyField label="Billing contact" htmlFor="billing-contact"><Input id="billing-contact" defaultValue="Priya Nair" /></PropertyField>;
}`,
    },
  ],
);

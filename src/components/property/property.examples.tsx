import { Circle, Flag } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { PropertySelect, type PropertyOption } from "./property-select";

const LAYOUTS = ["chip", "field"] as const;
const STATUSES: PropertyOption[] = [
  { id: "todo", label: "Not started", icon: <Circle /> },
  { id: "active", label: "In progress", dot: "var(--primary)" },
  { id: "done", label: "Done", dot: "var(--success)" },
];
const PEOPLE: PropertyOption[] = [
  { id: "ana", label: "Ana", avatar: { name: "Ana Costa" } },
  { id: "sam", label: "Sam", avatar: { name: "Sam Lee" } },
];

function SelectDemo({ layout = "chip", allowNone = false, disabled = false }: { layout?: "chip" | "field"; allowNone?: boolean; disabled?: boolean }) {
  const [value, setValue] = useState<string | null>("active");
  return <PropertySelect label="Status" options={STATUSES} value={value} onChange={setValue} layout={layout} allowNone={allowNone} isDisabled={disabled} disabledReason="Only the project owner can change status" />;
}

function AssigneeDemo() {
  const [value, setValue] = useState<string | null>("ana");
  return <PropertySelect label="Assignee" options={PEOPLE} value={value} onChange={setValue} allowNone noneLabel="Unassigned" />;
}

function SearchDemo() {
  const [value, setValue] = useState<string | null>(null);
  return <PropertySelect label="Assignee" options={Array.from({ length: 9 }, (_, i) => ({ id: `person-${i}`, label: `Teammate ${i + 1}`, avatar: { name: `Teammate ${i + 1}` } }))} value={value} onChange={setValue} allowNone noneLabel="Unassigned" />;
}

export const { meta, examples } = defineExamples(
  {
    component: "PropertySelect",
    category: "forms",
    status: "beta",
    description: "Borderless record property chip with icons, avatars, a selectable popover and search past seven options.",
    whenToUse: ["Status, priority and assignee in a record's property bar.", "Label/value rows in a record property rail."],
    whenNotToUse: ["Conventional forms — use Select.", "Free-form text entry — use ComboBox."],
    keyboard: ["Enter / Space — open", "Arrow keys — move through options", "Type in search — filter longer lists", "Enter — pick", "Escape — close"],
    tokens: ["foreground-secondary", "foreground-tertiary", "border", "ring", "radius-pill", "size-control-compact"],
    related: ["PropertyField", "Avatar", "Select"],
    controls: {
      layout: { type: "select", options: LAYOUTS, default: "chip" },
      allowNone: { type: "boolean", default: false },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ layout, allowNone, disabled }) => <SelectDemo layout={layout as (typeof LAYOUTS)[number]} allowNone={allowNone} disabled={disabled} />,
  },
  [
    {
      name: "Status, priority and assignee",
      render: () => <div className="flex flex-wrap items-center gap-2"><SelectDemo /><PropertySelect label="Priority" icon={<Flag />} options={[{ id: "high", label: "High", icon: <Flag /> }, { id: "low", label: "Low" }]} value="high" onChange={() => {}} /><AssigneeDemo /></div>,
      code: `<PropertySelect label="Status" options={statuses} value={status} onChange={setStatus} />
<PropertySelect label="Assignee" options={people} value={assignee} onChange={setAssignee} allowNone noneLabel="Unassigned" />`,
    },
    {
      name: "Rail field",
      render: () => <div className="w-64"><SelectDemo layout="field" allowNone /></div>,
      code: `<PropertySelect label="Status" layout="field" options={statuses} value={status} onChange={setStatus} />`,
    },
    {
      name: "Disabled with reason",
      render: () => <SelectDemo disabled />,
      code: `<PropertySelect label="Status" options={statuses} value={status} onChange={setStatus}
  isDisabled disabledReason="Only the project owner can change status" />`,
    },
    {
      name: "Searchable team",
      render: () => <SearchDemo />,
      code: `<PropertySelect label="Assignee" options={team} value={assignee} onChange={setAssignee} allowNone noneLabel="Unassigned" />`,
    },
  ],
);

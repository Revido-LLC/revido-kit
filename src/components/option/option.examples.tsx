"use client";

import { OptionItemContent, OptionLeadingContent, PriorityIcon } from "./option-item-content";
import { FileText, FolderKanban, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { ComboBox } from "../combobox/combobox";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { PropertySelect } from "../property/property-select";
import { Select } from "../select/select";
import { personOption, priorityOptions, statusOption, type Option, type OptionLeading } from "./option";

const STATUSES = [
  statusOption("todo", "Not started", "todo"),
  statusOption("active", "In progress", "in-progress"),
  statusOption("done", "Done", "done"),
];
const PEOPLE = [personOption({ id: "ana", name: "Ana Costa", email: "ana@trailhead.example", role: "Developer" }), personOption({ id: "sam", name: "Sam Lee", email: "sam@trailhead.example", role: "QA" })];
const PRIORITIES = priorityOptions();
const MATRIX: { label: string; options: Option[]; initial?: string }[] = [
  { label: "Icon", options: [
    { id: "projects", label: "Projects", leading: { kind: "icon", icon: <FolderKanban /> } },
    { id: "docs", label: "Docs", leading: { kind: "icon", icon: <FileText /> } },
  ] },
  { label: "Status", options: STATUSES, initial: "active" },
  { label: "Avatar", options: PEOPLE },
  { label: "Color", options: [
    { id: "primary", label: "Cobalt", leading: { kind: "color", color: "var(--primary)" } },
    { id: "success", label: "Emerald", leading: { kind: "color", color: "var(--success)" } },
  ] },
  { label: "Flag", options: [
    { id: "nl", label: "Netherlands", leading: { kind: "flag", country: "NL" } },
    { id: "be", label: "Belgium", leading: { kind: "flag", country: "BE" } },
  ] },
  { label: "Priority", options: PRIORITIES, initial: "high" },
];

const MATRIX_CONTROLS = ["Select", "ComboBox", "Menu", "PropertySelect"] as const;

function LeadingMatrix() {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(MATRIX.map((row) => [row.label, row.initial ?? row.options[0]!.id])));
  return (
    <ExampleMatrix
      label="Option leading consistency"
      rows={MATRIX}
      columns={MATRIX_CONTROLS}
      rowLabel={(row) => row.label}
      renderCell={({ label, options }, control) => {
        const value = values[label]!;
        const current = options.find((option) => option.id === value)!;
        const change = (next: string) => setValues((previous) => ({ ...previous, [label]: next }));
        if (control === "Select") return <Select aria-label={`${label} Select`} items={options} selectedKey={value} onSelectionChange={(key) => { if (key !== null) change(String(key)); }} />;
        if (control === "ComboBox") return <ComboBox aria-label={`${label} ComboBox`} items={options} selectedKey={value} onSelectionChange={(key) => { if (key !== null) change(String(key)); }} />;
        if (control === "PropertySelect") return <PropertySelect label={`${label} property`} options={options} value={value} onChange={(next) => { if (next !== null) change(next); }} />;
        return (
          <MenuTrigger>
            <Button aria-label={`${label} menu`} variant="outline" className="w-full justify-start">
              <OptionItemContent label={current.label} leading={current.leading} presentation="value" />
            </Button>
            <Menu aria-label={`${label} options`} selectionMode="single" selectedKeys={[value]} onAction={(key) => change(String(key))}>
              {options.map((option) => <MenuItem key={option.id} id={option.id} leading={option.leading}>{option.label}</MenuItem>)}
            </Menu>
          </MenuTrigger>
        );
      }}
    />
  );
}

function PresetsDemo() {
  const [status, setStatus] = useState<string | null>("active");
  const [priority, setPriority] = useState<string | null>("high");
  const [person, setPerson] = useState<string | null>("ana");
  return <div className="flex flex-wrap items-center gap-2">
    <PropertySelect label="Status" options={STATUSES} value={status} onChange={setStatus} />
    <PropertySelect label="Priority" options={PRIORITIES} value={priority} onChange={setPriority} />
    <PropertySelect label="Assignee" searchable options={PEOPLE} value={person} onChange={setPerson} allowNone noneLabel="Unassigned" />
  </div>;
}

function OptionMarks() {
  const [status, setStatus] = useState<string | null>("todo");
  return <div className="flex flex-wrap items-center gap-4">
    <OptionItemContent label="Projects" leading={{ kind: "icon", icon: "folder-kanban", tone: "primary" }} />
    <OptionItemContent label="In progress" leading={{ kind: "status", category: "in-progress" }} />
    <OptionLeadingContent leading={{ kind: "avatar", name: "Priya Nair" }} />
    <PriorityIcon level="high" />
    <PropertySelect label="Status" value={status} options={[{ id: "todo", label: "Todo" }, { id: "done", label: "Done" }]} onChange={setStatus} />
  </div>;
}

const KINDS = ["icon", "status", "avatar", "color", "flag", "priority"] as const;
const LEADING: Record<(typeof KINDS)[number], OptionLeading> = {
  icon: { kind: "icon", icon: <FolderKanban /> },
  status: statusOption("active", "In progress", "in-progress").leading!,
  avatar: { kind: "avatar", name: "Ana Costa" },
  color: { kind: "color", color: "var(--primary)" },
  flag: { kind: "flag", country: "NL" },
  priority: { kind: "priority", level: "high" },
};

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <div className="w-full text-body">
        <OptionItemContent label="In progress" leading={STATUSES[1]!.leading} presentation="value" />
      </div>
    ),
    component: "Option",
    keyboard: ["This data model has no keyboard handler; the owning picker handles option navigation and selection."],
    category: "data-display",
    status: "stable",
    description: "One semantic option model and renderer for labels, leading visuals, descriptions, shortcuts and selection across Kit controls.",
    whenToUse: ["Colour properties show swatches (`kind: \"color\"`), never a generic icon.", 
      "Define choices once and pass them to Select, ComboBox, PropertySelect, Menu or Command.",
      "Use statusOption, priorityOptions and personOption for workflow status, priority and people. personOption accepts email keywords and a searchable role chip shown only in the list.",
      "Use OptionItemContent when composing a custom row or compact selected value.",
    ],
    whenNotToUse: ["Standalone actions — use Button.", "Standalone status labels or avatars — use StatusLabel or Avatar."],
    tokens: ["foreground", "foreground-tertiary", "primary-text", "destructive", "border-input"],
    related: ["Select", "ComboBox", "Menu", "Command", "PropertySelect", "FilterBar", "StatusIcon", "Avatar"],
    subcomponents: ["OptionItemContent", "OptionLeadingContent", "PriorityIcon", "statusOption", "priorityOptions", "personOption"],
    controls: {
      kind: { type: "select", options: KINDS, default: "status" },
      label: { type: "text", default: "In progress" },
      description: { type: "text", default: "Work is underway" },
      shortcut: { type: "text", default: "S" },
      selected: { type: "boolean", default: true },
      presentation: { type: "select", options: ["list", "value"], default: "list" },
    },
    playground: ({ kind, label, description, shortcut, selected, presentation }) => <div className="w-(--size-step-72) max-w-full text-body">
      <OptionItemContent label={label} description={description} leading={LEADING[kind as (typeof KINDS)[number]]} shortcut={shortcut} selectionMode="single" isSelected={selected} presentation={presentation as "list" | "value"} />
    </div>,
    playgroundCode: ({ kind, label, description, shortcut, selected, presentation }) => `<OptionItemContent
  label=${JSON.stringify(label)}
  leading={${kind === "icon" ? '{ kind: "icon", icon: <FolderKanban /> }' : kind === "status" ? `statusOption("active", ${JSON.stringify(label)}, "in-progress").leading` : kind === "avatar" ? '{ kind: "avatar", name: "Ana Costa" }' : kind === "color" ? '{ kind: "color", color: "var(--primary)" }' : '{ kind: "priority", level: "high" }'}}
  description=${JSON.stringify(description)} shortcut=${JSON.stringify(shortcut)}
  selectionMode="single" isSelected={${selected}} presentation="${presentation}"
/>`,
  },
  [
    {
      name: "Leading kinds across controls",
      description: "Icon, status, avatar, color, flag and priority share the same leading box in each control. Changing a row updates all four values.",
      render: () => <LeadingMatrix />,
      code: `const statuses = [statusOption("todo", "Not started", "todo"), statusOption("active", "In progress", "in-progress"), statusOption("done", "Done", "done")];
<Select label="Status" items={statuses} selectedKey={status} onSelectionChange={setStatus} />
<ComboBox label="Status" items={statuses} selectedKey={status} onSelectionChange={setStatus} />
<Menu selectionMode="single" selectedKeys={[status]} onAction={setStatus}>
  {statuses.map((option) => <MenuItem key={option.id} id={option.id} leading={option.leading}>{option.label}</MenuItem>)}
</Menu>
<PropertySelect label="Status" options={statuses} value={status} onChange={setStatus} />`,
    },
    {
      name: "Workflow presets",
      description: "Status categories use their glyphs; priorities use bars or the urgent alert; people keep their avatar in both the list and selected value.",
      render: () => <PresetsDemo />,
      code: `const statuses = [statusOption("todo", "Not started", "todo"), statusOption("active", "In progress", "in-progress"), statusOption("done", "Done", "done")];
const priorities = priorityOptions();
const people = [personOption({ id: "ana", name: "Ana Costa", email: "ana@trailhead.example", role: "Developer" })];
<PropertySelect label="Status" options={statuses} value={status} onChange={setStatus} />
<PropertySelect label="Priority" options={priorities} value={priority} onChange={setPriority} />
<PropertySelect label="Assignee" searchable options={people} value={assignee} onChange={setAssignee} allowNone noneLabel="Unassigned" />`,
    },
    {
      name: "Row anatomy and states",
      description: "The renderer owns layout; the parent control owns focus and disabled behavior. Single selection reserves a trailing check; multiple selection uses a leading checkbox.",
      render: () => <ul className="w-(--size-step-80) max-w-full flex flex-col gap-3 text-body">
        <li><OptionItemContent label="Edit feature" leading={{ kind: "icon", icon: <Pencil /> }} description="Update the title and properties" shortcut="E" /></li>
        <li><OptionItemContent label="In progress" leading={statusOption("active", "In progress", "in-progress").leading} selectionMode="single" isSelected /></li>
        <li><OptionItemContent label="Ana Costa" leading={PEOPLE[0]!.leading} meta="Developer" selectionMode="multiple" isSelected /></li>
        <li><OptionItemContent label="Delete feature" leading={{ kind: "icon", icon: <Trash2 />, tone: "danger" }} tone="danger" disabledReason="Complete its tasks before deleting" /></li>
      </ul>,
      code: `<MenuItem leading={{ kind: "icon", icon: <Pencil /> }} description="Update the title and properties" shortcut="E">Edit feature</MenuItem>
<MenuItem leading={{ kind: "icon", icon: <Trash2 />, tone: "danger" }} tone="danger" isDisabled disabledReason="Complete its tasks before deleting">Delete feature</MenuItem>`,
    },
    {
      name: "Compact values",
      description: "Selected values keep the same leading visual and label while omitting list descriptions, shortcut hints and selection marks.",
      render: () => <div className="flex flex-wrap items-center gap-6 text-body">
        {[STATUSES[1]!, PEOPLE[0]!, PRIORITIES.find((option) => option.id === "high")!].map((option) => <span key={option.id} className="inline-flex"><OptionItemContent {...option} presentation="value" /></span>)}
      </div>,
      code: `<OptionItemContent label="In progress" leading={statusOption("active", "In progress", "in-progress").leading} presentation="value" />`,
    },

    {
      name: "Option marks outside a picker",
      description: "Reuse the same marks in rows and summaries, so a value looks the same everywhere.",
      render: () => <OptionMarks />,
      code: `<OptionItemContent label="Projects" leading={{ kind: "icon", icon: "folder-kanban", tone: "primary" }} />
<OptionItemContent label="In progress" leading={{ kind: "status", category: "in-progress" }} />
<OptionLeadingContent leading={{ kind: "avatar", name: "Priya Nair" }} />
<PriorityIcon level="high" />
<PropertySelect label="Status" value="todo" onChange={setStatus} options={[{ id: "todo", label: "Todo" }, { id: "done", label: "Done" }]} />`,
    },
  ],
);

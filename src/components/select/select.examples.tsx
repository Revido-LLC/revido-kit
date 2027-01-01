"use client";

import { Briefcase, User } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { personOption, priorityOptions, statusOption } from "../option/option";
import { Select, SelectItem, SelectSection, type SelectItems } from "./select";

const SIZES = ["md", "compact"] as const;

const STATUSES: SelectItems = [
  {
    id: "open",
    title: "Open",
    items: [
      statusOption("todo", "Not started", "todo"),
      statusOption("doing", "In progress", "in-progress"),
      statusOption("review", "In review", "in-review"),
    ],
  },
  {
    id: "closed",
    title: "Closed",
    items: [
      statusOption("done", "Done", "done"),
      { ...statusOption("cancelled", "Cancelled", "cancelled"), isDisabled: true },
    ],
  },
];

export const { meta, examples } = defineExamples(
  {
    preview: () => <Select className="w-full" aria-label="Status" size="compact" items={STATUSES} defaultSelectedKey="doing" />,
    component: "Select",
    category: "forms",
    status: "stable",
    description: "Single-choice popover. Pass items with id/label or nest SelectItem in SelectSection; control selectedKey with onSelectionChange, or initialize defaultSelectedKey.",
    whenToUse: ["Choose among more than five options or save space. Supply label or aria-label; items support leading, description and grouped sections."],
    whenNotToUse: [
      "2–5 options that should all be visible — use RadioGroup or segmented Tabs.",
      "Long or searchable lists — use ComboBox.",
      "Actions — use Menu.",
    ],
    keyboard: ["Enter / Space / ↓ — open", "↑ / ↓ — move", "Type — jump to option", "Escape — close"],
    tokens: ["background-raised", "input", "popover", "shadow-popover", "background-hover", "primary-text", "radius-control", "size-control-compact"],
    subcomponents: ["SelectItem", "SelectSection"],
    related: ["Option", "ComboBox", "RadioGroup", "Menu"],
    controls: {
      size: { type: "select", options: SIZES, default: "md" },
      label: { type: "text", default: "Status" },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ size, label, disabled }) => (
      <Select
        className="w-(--size-step-60)"
        label={label}
        items={STATUSES}
        defaultSelectedKey="doing"
        size={size as (typeof SIZES)[number]}
        isDisabled={disabled}
      />
    ),
  },
  [
    {
      name: "Status with glyphs and sections",
      description: "Shows status with glyphs and sections with Select. Use it to choose among more than five options or save space. Supply label or aria-label; items support leading, description and grouped sections.",
      render: () => <Select className="w-(--size-step-60)" label="Status" items={STATUSES} defaultSelectedKey="doing" />,
      code: `const statuses = [{ id: "open", title: "Open", items: [
  statusOption("todo", "Not started", "todo"),
  statusOption("doing", "In progress", "in-progress"),
] }, { id: "closed", title: "Closed", items: [statusOption("done", "Done", "done")] }];
<Select label="Status" items={statuses} selectedKey={status} onSelectionChange={setStatus} />`,
    },
    {
      name: "Icons and descriptions",
      description: "Shows icons and descriptions with Select. Use it to choose among more than five options or save space. Supply label or aria-label; items support leading, description and grouped sections.",
      render: () => (
        <Select
          className="w-(--size-step-64)"
          label="Visibility"
          defaultSelectedKey="team"
          items={[
            { id: "me", label: "Only me", leading: { kind: "icon", icon: <User /> }, description: "Private draft" },
            { id: "team", label: "Team", leading: { kind: "icon", icon: <Briefcase /> }, description: "Everyone on the project" },
          ]}
        />
      ),
      code: `<Select label="Visibility" items={[{ id: "me", label: "Only me", leading: { kind: "icon", icon: <User /> }, description: "Private draft" }]} />`,
    },
    {
      name: "Compact, placeholder and error",
      description: "Shows compact, placeholder and error with Select. Use it to choose among more than five options or save space. Supply label or aria-label; items support leading, description and grouped sections.",
      render: () => (
        <ExampleMatrix label="Select states" rows={["Compact placeholder", "Required error"] as const} columns={["Select"] as const}
          renderCell={(state) => state === "Compact placeholder"
            ? <Select className="w-(--size-step-44)" aria-label="Priority" size="compact" placeholder="Priority" items={priorityOptions()} />
            : <Select className="w-(--size-step-52)" label="Owner" isRequired isInvalid errorMessage="Pick an owner." items={[{ id: "a", label: "Anna" }]} />} />
      ),
      code: `<Select aria-label="Priority" size="compact" placeholder="Priority" items={priorityOptions()} />

<Select label="Owner" isRequired isInvalid errorMessage="Pick an owner." items={owners} />

// Every field of this form is required, so none has a star.
<Select label="Owner" isRequired hideRequiredMark items={owners} />`,
    },
    {
      name: "Hand-written sections",
      description: "Shows hand-written sections with Select. Use it to choose among more than five options or save space. Supply label or aria-label; items support leading, description and grouped sections.",
      render: () => (
        <Select className="w-(--size-step-56)" label="Assignee" defaultSelectedKey="rodrigo">
          <SelectSection title="Design">
            <SelectItem id="rodrigo" leading={personOption({ id: "rodrigo", name: "Rodrigo" }).leading}>Rodrigo</SelectItem>
          </SelectSection>
          <SelectSection title="Engineering">
            <SelectItem id="sam" leading={personOption({ id: "sam", name: "Sam" }).leading}>Sam</SelectItem>
            <SelectItem id="lee" leading={personOption({ id: "lee", name: "Lee" }).leading} description="On leave">
              Lee
            </SelectItem>
          </SelectSection>
        </Select>
      ),
      code: `<Select label="Assignee">
  <SelectSection title="Design"><SelectItem id="rodrigo" leading={personOption({ id: "rodrigo", name: "Rodrigo" }).leading}>Rodrigo</SelectItem></SelectSection>
</Select>`,
    },

    {
      name: "Invoice status by stage",
      description: "Group the options with SelectSection when a short list falls into clear stages.",
      render: () => (
        <Select label="Invoice status" defaultSelectedKey="sent">
          <SelectSection title="Open">
            <SelectItem id="draft">Draft</SelectItem>
            <SelectItem id="sent">Sent</SelectItem>
          </SelectSection>
          <SelectSection title="Closed">
            <SelectItem id="paid">Paid</SelectItem>
          </SelectSection>
        </Select>
      ),
      code: `<Select label="Invoice status" defaultSelectedKey="sent">
  <SelectSection title="Open">
    <SelectItem id="draft">Draft</SelectItem>
    <SelectItem id="sent">Sent</SelectItem>
  </SelectSection>
  <SelectSection title="Closed">
    <SelectItem id="paid">Paid</SelectItem>
  </SelectSection>
</Select>`,
    },
  ],
);

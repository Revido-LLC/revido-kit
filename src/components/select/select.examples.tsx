import { Briefcase, User } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Select, SelectItem, SelectSection, type SelectItems } from "./select";

const SIZES = ["md", "compact"] as const;

const STATUSES: SelectItems = [
  {
    id: "open",
    title: "Open",
    items: [
      { id: "todo", label: "To do", dot: "var(--foreground-tertiary)" },
      { id: "doing", label: "In progress", dot: "var(--warning)" },
      { id: "review", label: "In review", dot: "var(--info)" },
    ],
  },
  {
    id: "closed",
    title: "Closed",
    items: [
      { id: "done", label: "Done", dot: "var(--success)" },
      { id: "cancelled", label: "Cancelled", dot: "var(--destructive)", isDisabled: true },
    ],
  },
];

export const { meta, examples } = defineExamples(
  {
    component: "Select",
    category: "forms",
    status: "stable",
    description: "Pick one option from a popover list: 32px trigger, 28px rows with a check, optional status dot/icon, descriptions and sections.",
    whenToUse: ["More than ~5 options, or when space is tight (status, owner, category)."],
    whenNotToUse: [
      "2–5 options that should all be visible — use RadioGroup or segmented Tabs.",
      "Long or searchable lists — use ComboBox.",
      "Actions — use Menu.",
    ],
    keyboard: ["Enter / Space / ↓ — open", "↑ / ↓ — move", "Type — jump to option", "Escape — close"],
    tokens: ["background-raised", "input", "popover", "shadow-popover", "background-hover", "primary-text", "radius-control", "size-control-compact"],
    subcomponents: ["SelectItem", "SelectSection"],
    related: ["ComboBox", "RadioGroup", "Menu"],
    controls: {
      size: { type: "select", options: SIZES, default: "md" },
      label: { type: "text", default: "Status" },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ size, label, disabled }) => (
      <Select
        className="w-60"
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
      name: "Status with dots and sections",
      render: () => <Select className="w-60" label="Status" items={STATUSES} defaultSelectedKey="doing" />,
      code: `<Select label="Status" items={statuses} selectedKey={status} onSelectionChange={setStatus} />
// items: [{ id: "open", title: "Open", items: [{ id: "doing", label: "In progress", dot: "var(--warning)" }] }]`,
    },
    {
      name: "Icons and descriptions",
      render: () => (
        <Select
          className="w-64"
          label="Visibility"
          defaultSelectedKey="team"
          items={[
            { id: "me", label: "Only me", icon: <User />, description: "Private draft" },
            { id: "team", label: "Team", icon: <Briefcase />, description: "Everyone on the project" },
          ]}
        />
      ),
      code: `<Select label="Visibility" items={[{ id: "me", label: "Only me", icon: <User />, description: "Private draft" }]} />`,
    },
    {
      name: "Compact, placeholder and error",
      render: () => (
        <div className="flex flex-wrap items-start gap-4">
          <Select className="w-44" aria-label="Priority" size="compact" placeholder="Priority">
            <SelectItem id="high">High</SelectItem>
            <SelectItem id="medium">Medium</SelectItem>
            <SelectItem id="low">Low</SelectItem>
          </Select>
          <Select className="w-52" label="Owner" isRequired isInvalid errorMessage="Pick an owner." items={[{ id: "a", label: "Anna" }]} />
        </div>
      ),
      code: `<Select aria-label="Priority" size="compact" placeholder="Priority">
  <SelectItem id="high">High</SelectItem>
  <SelectItem id="low">Low</SelectItem>
</Select>`,
    },
    {
      name: "Hand-written sections",
      render: () => (
        <Select className="w-56" label="Assignee" defaultSelectedKey="rodrigo">
          <SelectSection title="Design">
            <SelectItem id="rodrigo">Rodrigo</SelectItem>
          </SelectSection>
          <SelectSection title="Engineering">
            <SelectItem id="sam">Sam</SelectItem>
            <SelectItem id="lee" description="On leave">
              Lee
            </SelectItem>
          </SelectSection>
        </Select>
      ),
      code: `<Select label="Assignee">
  <SelectSection title="Design"><SelectItem id="rodrigo">Rodrigo</SelectItem></SelectSection>
</Select>`,
    },
  ],
);

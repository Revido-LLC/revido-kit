"use client";

import { useState } from "react";
import { ExampleMatrix } from "../../lib/example-matrix";
import NotificationChannels from "./checkbox-group.recipe";
import { defineExamples } from "../../lib/examples";
import { Checkbox, CheckboxGroup, CheckboxIndicator } from "./checkbox";

const STATES = ["unchecked", "checked", "indeterminate"] as const;

function SelectAll() {
  const [rows, setRows] = useState<Record<string, boolean>>({ a: true, b: false, c: false });
  const values = Object.values(rows);
  const all = values.every(Boolean);
  const some = values.some(Boolean);
  return (
    <div className="flex flex-col gap-2">
      <Checkbox
        isSelected={all}
        isIndeterminate={some && !all}
        onChange={(next) => setRows({ a: next, b: next, c: next })}
      >
        All tasks
      </Checkbox>
      <div className="flex flex-col gap-2 ps-6">
        {Object.keys(rows).map((key) => (
          <Checkbox key={key} isSelected={rows[key]} onChange={(next) => setRows({ ...rows, [key]: next })}>
            Task {key.toUpperCase()}
          </Checkbox>
        ))}
      </div>
    </div>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "Checkbox",
    category: "forms",
    status: "stable",
    description: "18px checkbox with a defined resting outline and an accent fill when selected. A dash shows a mixed selection.",
    whenToUse: [
      "Independent yes/no answers in a form that is submitted later.",
      "Selecting rows in a list or table (with indeterminate for “select all”).",
      "“Pick any” lists — wrap them in CheckboxGroup.",
    ],
    whenNotToUse: [
      "Settings that apply immediately — use Switch.",
      "Choosing exactly one option — use RadioGroup or Select.",
    ],
    keyboard: ["Space — toggle", "Tab — move focus"],
    tokens: ["primary", "primary-foreground", "foreground-tertiary", "background-control", "ring", "radius-control"],
    subcomponents: ["CheckboxGroup", "CheckboxIndicator", "checkboxBoxClassName"],
    subcomponentPreviews: { CheckboxGroup: "Group", CheckboxIndicator: "Check mark without a control" },
    related: ["Switch", "RadioGroup"],
    preview: () => (
      <div className="flex items-center gap-4">
        <Checkbox defaultSelected>Email</Checkbox>
        <Checkbox>Slack</Checkbox>
        <Checkbox isDisabled>Push</Checkbox>
      </div>
    ),
    controls: {
      state: { type: "select", options: STATES, default: "checked" },
      label: { type: "text", default: "Billable" },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ state, label, disabled }) => (
      <Checkbox
        isSelected={state === "checked"}
        isIndeterminate={state === "indeterminate"}
        isDisabled={disabled}
      >
        {label}
      </Checkbox>
    ),
  },
  [
    {
      name: "States",
      description: "Compares the available states of Checkbox. Use it for independent yes/no answers in a form that is submitted later.",
      render: () => (
        <ExampleMatrix label="Checkbox states" rows={["Unchecked", "Checked", "Indeterminate", "Disabled", "Invalid"] as const} columns={["Selection"] as const}
          renderCell={(state) => <Checkbox aria-label={state} defaultSelected={state === "Checked" || state === "Disabled"}
            isIndeterminate={state === "Indeterminate"} isDisabled={state === "Disabled"} isInvalid={state === "Invalid"} />} />
      ),
      code: `<Checkbox>Unchecked</Checkbox>
<Checkbox defaultSelected>Checked</Checkbox>
<Checkbox isIndeterminate>Indeterminate</Checkbox>
<Checkbox isDisabled>Disabled</Checkbox>`,
    },
    {
      name: "With description",
      description: "Shows with description with Checkbox. Use it for independent yes/no answers in a form that is submitted later.",
      render: () => (
        <Checkbox defaultSelected description="The client sees this item on the proposal.">
          Visible to client
        </Checkbox>
      ),
      code: `<Checkbox description="The client sees this item on the proposal.">Visible to client</Checkbox>`,
    },
    {
      name: "Group",
      description: "One labelled set; `value` is the array of checked values.",
      recipeFile: "checkbox-group.recipe.tsx",
      render: () => <NotificationChannels />,
      code: `<CheckboxGroup label="Notify me by" value={channels} onChange={setChannels}>
  <Checkbox value="email">Email</Checkbox>
  <Checkbox value="slack">Slack</Checkbox>
</CheckboxGroup>`,
    },
    {
      name: "Select all rows",
      description: "Indeterminate when some, not all, rows are selected.",
      render: () => <SelectAll />,
      code: `<Checkbox isSelected={all} isIndeterminate={some && !all} onChange={selectAll}>All tasks</Checkbox>`,
    },

    {
      name: "Email preferences",
      description: "Set defaultValue on the group to start with some of the boxes checked.",
      render: () => (
        <CheckboxGroup label="Email me about" defaultValue={["invoices"]}>
          <Checkbox value="invoices">Paid invoices</Checkbox>
          <Checkbox value="comments">New comments</Checkbox>
          <Checkbox value="digest">Weekly project digest</Checkbox>
        </CheckboxGroup>
      ),
      code: `<CheckboxGroup label="Email me about" defaultValue={["invoices"]}>
  <Checkbox value="invoices">Paid invoices</Checkbox>
  <Checkbox value="comments">New comments</Checkbox>
  <Checkbox value="digest">Weekly project digest</Checkbox>
</CheckboxGroup>`,
    },

    {
      name: "Check mark without a control",
      description: "Draw only the tick in a row that already handles selection, so there is one control to focus.",
      render: () => <CheckboxIndicator isSelected isIndeterminate={false} />,
      code: `<CheckboxIndicator isSelected isIndeterminate={false} />`,
    },
  ],
);

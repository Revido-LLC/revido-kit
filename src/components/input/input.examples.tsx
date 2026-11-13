"use client";

import { Search } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { Label } from "../label/label";
import { Input } from "./input";
import { TextField } from "./text-field";

export const { meta, examples } = defineExamples(
  {
    preview: () => <TextField className="w-full" label="Project name" placeholder="Website redesign" />,
    component: "Input",
    category: "forms",
    status: "stable",
    description: "Single-line native text input: 32px, 6px radius, cobalt focus halo. TextField wraps it with label and validation.",
    whenToUse: [
      "New forms: TextField (label, description, error wired by React Aria).",
      "Existing react-hook-form / native forms: bare Input + Label with `htmlFor`.",
    ],
    whenNotToUse: [
      "Numbers with steppers or currency — use NumberField.",
      "Dates — use DatePicker.",
      "Picking from a list — use Select or ComboBox.",
      "Search boxes with a clear button — use SearchField.",
    ],
    keyboard: ["Tab — move focus"],
    tokens: ["background-raised", "input", "border-strong", "ring", "destructive", "foreground-quaternary", "radius-control", "size-control"],
    subcomponents: ["TextField"],
    related: ["Label", "Textarea", "NumberField", "SearchField"],
    controls: {
      label: { type: "text", default: "Project name" },
      placeholder: { type: "text", default: "e.g. Website redesign" },
      description: { type: "text", default: "" },
      required: { type: "boolean", default: false },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ label, placeholder, description, required, disabled }) => (
      <TextField
        className="w-72"
        label={label}
        placeholder={placeholder}
        description={description || undefined}
        isRequired={required}
        isDisabled={disabled}
      />
    ),
  },
  [
    {
      name: "TextField",
      description: "Label, description and validation in one component — the default for new forms.",
      render: () => (
        <div className="flex w-72 flex-col gap-4">
          <TextField label="Project name" placeholder="e.g. Website redesign" description="Visible to the client." />
          <TextField label="Email" type="email" defaultValue="not-an-email" isInvalid errorMessage="Enter a valid email." />
        </div>
      ),
      code: `<TextField label="Project name" description="Visible to the client." />
<TextField label="Email" type="email" isRequired errorMessage="Enter a valid email." />`,
    },
    {
      name: "Bare input",
      description: "For existing forms: pair with Label via `htmlFor`; set `aria-invalid` for the error border.",
      render: () => (
        <div className="flex w-72 flex-col gap-1.5">
          <Label htmlFor="example-client">Client</Label>
          <Input id="example-client" placeholder="Acme B.V." />
        </div>
      ),
      code: `<Label htmlFor="client">Client</Label>
<Input id="client" {...register("client")} />`,
    },
    {
      name: "Compact",
      description: "`size=\"compact\"` is 28px for dense toolbars and filter rows; prefer it over `className=\"h-7\"`.",
      render: () => (
        <div className="flex w-72 flex-col gap-2">
          <Input aria-label="Default" placeholder="Default (32px)" />
          <Input size="compact" aria-label="Compact" placeholder="Compact (28px)" />
        </div>
      ),
      code: `<Input size="compact" placeholder="Filter tasks" aria-label="Filter tasks" />`,
    },
    {
      name: "States",
      render: () => (
        <ExampleMatrix label="Input states" rows={["Placeholder", "Invalid", "Disabled"] as const} columns={["Input"] as const}
          renderCell={(state) => <Input className="w-72" aria-label={state} placeholder={state === "Placeholder" ? "Placeholder" : undefined}
            defaultValue={state === "Invalid" ? "Invalid value" : state === "Disabled" ? "Disabled" : undefined}
            aria-invalid={state === "Invalid" || undefined} disabled={state === "Disabled"} />} />
      ),
      code: `<Input aria-invalid />
<Input disabled />`,
    },
    {
      name: "With icon",
      description: "Position an icon over the padding; prefer SearchField for real search.",
      render: () => (
        <div className="relative w-72">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-foreground-tertiary" />
          <Input className="pl-8" placeholder="Filter tasks" aria-label="Filter tasks" />
        </div>
      ),
      code: `<div className="relative">
  <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-foreground-tertiary" />
  <Input className="pl-8" placeholder="Filter tasks" aria-label="Filter tasks" />
</div>`,
    },
  ],
);

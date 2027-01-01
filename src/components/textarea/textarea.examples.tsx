"use client";

import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { Label } from "../label/label";
import { Textarea } from "./textarea";

export const { meta, examples } = defineExamples(
  {
    preview: () => <Textarea className="w-full" aria-label="Note" rows={2} placeholder="Add a note…" />,
    component: "Textarea",
    category: "forms",
    status: "stable",
    description: "Multi-line native text input styled like Input; grows with its content.",
    whenToUse: ["Notes, descriptions and comments — free text longer than one line."],
    whenNotToUse: [
      "Rich text (mentions, formatting) — use the document editor.",
      "New forms with label + validation — use `<TextField multiline>`.",
    ],
    keyboard: ["Tab — move focus", "Enter — new line"],
    tokens: ["background-raised", "input", "ring", "destructive", "radius-control"],
    related: ["Input", "TextField"],
    controls: {
      placeholder: { type: "text", default: "Add a note…" },
      disabled: { type: "boolean", default: false },
      invalid: { type: "boolean", default: false },
    },
    playground: ({ placeholder, disabled, invalid }) => (
      <Textarea className="w-(--size-step-80) max-w-full" aria-label="Note" placeholder={placeholder} disabled={disabled} aria-invalid={invalid || undefined} />
    ),
  },
  [
    {
      name: "Default",
      description: "Shows Textarea with its default props. Use it for notes, descriptions and comments — free text longer than one line.",
      render: () => (
        <div className="flex w-(--size-step-80) max-w-full flex-col gap-1.5">
          <Label htmlFor="example-notes">Notes</Label>
          <Textarea id="example-notes" placeholder="Add a note…" />
        </div>
      ),
      code: `<Label htmlFor="notes">Notes</Label>
<Textarea id="notes" placeholder="Add a note…" />`,
    },
    {
      name: "Rows",
      description: "`rows` sets how many lines the empty field has room for. Without it the field starts at one line. Both grow with their text.",
      render: () => (
        <div className="flex w-(--size-step-80) max-w-full flex-col gap-3">
          <Textarea aria-label="Short reply" placeholder="Starts at one line" />
          <Textarea aria-label="Description" rows={5} placeholder="Starts at five lines" />
        </div>
      ),
      code: `<Textarea aria-label="Short reply" />
<Textarea aria-label="Description" rows={5} />`,
    },
    {
      name: "States",
      description: "Compares the available states of Textarea. Use it for notes, descriptions and comments — free text longer than one line.",
      render: () => (
        <ExampleMatrix label="Textarea states" rows={["Invalid", "Disabled"] as const} columns={["Note"] as const}
          renderCell={(state) => <Textarea className="w-(--size-step-64)" aria-label={state} aria-invalid={state === "Invalid" || undefined} disabled={state === "Disabled"} placeholder={state} />} />
      ),
      code: `<Textarea aria-invalid />
<Textarea disabled />`,
    },
  ],
);

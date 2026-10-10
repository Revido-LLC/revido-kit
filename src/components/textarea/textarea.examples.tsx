import { defineExamples } from "../../lib/examples";
import { Label } from "../label/label";
import { Textarea } from "./textarea";

export const { meta, examples } = defineExamples(
  {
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
      <Textarea className="w-80" placeholder={placeholder} disabled={disabled} aria-invalid={invalid || undefined} />
    ),
  },
  [
    {
      name: "Default",
      render: () => (
        <div className="flex w-80 flex-col gap-1.5">
          <Label htmlFor="example-notes">Notes</Label>
          <Textarea id="example-notes" placeholder="Add a note…" />
        </div>
      ),
      code: `<Label htmlFor="notes">Notes</Label>
<Textarea id="notes" placeholder="Add a note…" />`,
    },
    {
      name: "States",
      render: () => (
        <div className="flex w-80 flex-col gap-2">
          <Textarea aria-invalid placeholder="Invalid" />
          <Textarea disabled placeholder="Disabled" />
        </div>
      ),
      code: `<Textarea aria-invalid />
<Textarea disabled />`,
    },
  ],
);

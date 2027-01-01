"use client";

import { defineExamples } from "../../lib/examples";
import { Input } from "../input/input";
import { TextField } from "../input/text-field";
import { Label } from "./label";

export const { meta, examples } = defineExamples(
  {
    preview: () => <Label isRequired>Email</Label>,
    component: "Label",
    keyboard: ["The text label adds no focus stop; Tab reaches any associated control."],
    category: "forms",
    status: "stable",
    description: "Field label: 12px medium text, wired automatically inside React Aria fields.",
    whenToUse: [
      "Naming a form control — every input needs a visible label or an aria-label.",
      "Inside TextField/Select etc. (wired automatically), or with `htmlFor` next to a bare Input.",
    ],
    whenNotToUse: ["Section titles or headings — use heading text styles.", "Helper text — use the field description."],
    tokens: ["foreground-secondary"],
    related: ["TextField", "Input"],
    controls: {
      text: { type: "text", default: "Email" },
      required: { type: "boolean", default: false },
    },
    playground: ({ text, required }) => <Label isRequired={required}>{text}</Label>,
  },
  [
    {
      name: "Required",
      description:
        "`isRequired` appends a destructive `*`. It is visual only: also set `isRequired` on the control for `aria-required` and validation. TextField, Select and the other Kit fields show the marker automatically.",
      render: () => (
        <div className="flex w-(--size-step-64) flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="example-required-email" isRequired>
              Email
            </Label>
            <Input id="example-required-email" type="email" required placeholder="name@company.example" />
          </div>
          <TextField label="Company" isRequired placeholder="Revido" />
        </div>
      ),
      code: `<Label htmlFor="email" isRequired>Email</Label>
<Input id="email" type="email" required />

{/* Kit fields show the marker from their own isRequired */}
<TextField label="Company" isRequired />`,
    },
    {
      name: "Tone and size",
      description:
        "`tone=\"muted\"` is tertiary text (the same colour apps used to get from `text-muted-foreground`); `size=\"md\"` is body size. Use these instead of `className` overrides.",
      render: () => (
        <div className="flex flex-col gap-3">
          <Label>Default label</Label>
          <Label tone="muted">Muted label</Label>
          <Label size="md">Body-size label</Label>
        </div>
      ),
      code: `<Label>Default label</Label>
<Label tone="muted">Muted label</Label>
<Label size="md">Body-size label</Label>`,
    },
    {
      name: "With an input",
      description: "Bare Input + Label pair, linked with `htmlFor`/`id`.",
      render: () => (
        <div className="flex w-(--size-step-64) flex-col gap-1.5">
          <Label htmlFor="example-email">Email</Label>
          <Input id="example-email" type="email" placeholder="name@company.example" />
        </div>
      ),
      code: `<Label htmlFor="email">Email</Label>
<Input id="email" type="email" />`,
    },

    {
      name: "Plain label",
      description: "Start with the default label, and add a tone or size only when the layout asks for one.",
      render: () => <Label>Client name</Label>,
      code: `<Label>Client name</Label>`,
    },
  ],
);

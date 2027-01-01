"use client";

import { ColorField } from "react-aria-components";
import InvoiceReference from "./field-description.recipe";
import InvalidColor from "./field-error.recipe";
import { defineExamples } from "../../lib/examples";
import { Input } from "../input/input";
import { TextField } from "../input/text-field";
import { FieldDescription, FieldError, FieldLabel, fieldControlVariants, fieldInputClassName } from "./field";

export const { meta, examples } = defineExamples(
  {
    component: "FieldLabel",
    keyboard: ["The label adds no focus stop; Tab reaches the associated control, which owns keyboard input."],
    category: "forms",
    status: "stable",
    description:
      "The label, description and error rows every Kit form control shares: 12px medium label, 12px tertiary help, 12px destructive error.",
    whenToUse: [
      "Building a custom field on a React Aria field that the Kit has none for, such as ColorField, so it matches Kit fields.",
      "Most of the time you don't: TextField, Select, ComboBox, NumberField, SearchField and DatePicker take `label`, `description` and `errorMessage` props.",
    ],
    whenNotToUse: ["Section titles or headings — use a heading.", "Standalone captions — use text-foreground-tertiary text."],
    tokens: ["foreground-secondary", "foreground-tertiary", "destructive", "input", "radius-control", "size-control"],
    subcomponents: ["FieldDescription", "FieldError"],
    subcomponentPreviews: {FieldDescription: "Help text", FieldError: "Field anatomy"},
    related: ["Label", "TextField", "Select", "NumberField"],
    preview: () => (
      <div className="flex w-full items-center gap-3">
        <FieldLabel className="shrink-0" htmlFor="field-label-preview">Reference</FieldLabel>
        <Input id="field-label-preview" defaultValue="INV-26" />
      </div>
    ),
    controls: {
      label: { type: "text", default: "Invoice reference" },
      description: { type: "text", default: "Shown on the PDF." },
      invalid: { type: "boolean", default: false },
      required: { type: "boolean", default: false },
    },
    playground: ({ label, description, invalid, required }) => (
      <TextField
        className="w-(--size-step-72) max-w-full"
        label={label}
        description={description || undefined}
        errorMessage="Enter a reference."
        isInvalid={invalid}
        isRequired={required}
      />
    ),
    playgroundCode: ({ label, description, invalid, required }) => `// TextField draws the label, description and error rows itself.
<TextField
  label=${JSON.stringify(label)}${description ? `\n  description=${JSON.stringify(description)}` : ""}
  errorMessage="Enter a reference."${invalid ? "\n  isInvalid" : ""}${required ? "\n  isRequired" : ""}
/>`,
  },
  [
    {
      name: "Help text",
      description: "Connect a visible instruction to a bare Input so it is announced when the input receives focus. TextField does this itself with `label` and `description`.",
      recipeFile: "field-description.recipe.tsx",
      render: () => <InvoiceReference />,
      code: `<div className={fieldStyles.root}>
  <FieldLabel htmlFor="invoice-reference">Invoice reference</FieldLabel>
  <Input id="invoice-reference" aria-describedby="invoice-reference-help" defaultValue="INV-26" />
  <FieldDescription id="invoice-reference-help">Shown on the PDF.</FieldDescription>
</div>`,
    },
    {
      name: "Field anatomy",
      description: "A field the Kit has none for: label, control, description and error, wired by the React Aria field around them.",
      recipeFile: "field-error.recipe.tsx",
      render: () => <InvalidColor />,
      code: `import { ColorField, Input } from "react-aria-components";

<ColorField className={fieldStyles.root} isInvalid>
  <FieldLabel>Brand color</FieldLabel>
  <div className={fieldControlVariants()}><Input className={fieldInputClassName} /></div>
  <FieldDescription>Shown on your invoices.</FieldDescription>
  <FieldError>Enter a full color code.</FieldError>
</ColorField>`,
    },
    {
      name: "Compact control",
      description: "28px frame for filters and table cells.",
      render: () => (
        <div className="w-(--size-step-56) max-w-full">
          <div className={fieldControlVariants({ size: "compact" })}>
            <input aria-label="Filter" className={fieldInputClassName} placeholder="Filter…" />
          </div>
        </div>
      ),
      code: `<div className={fieldControlVariants({ size: "compact" })}>
  <input aria-label="Filter" className={fieldInputClassName} placeholder="Filter…" />
</div>`,
    },

    {
      name: "Label for a custom control",
      description: "Use FieldLabel for a control you build yourself; Kit inputs already take a label prop.",
      render: () => <FieldLabel>Billing contact</FieldLabel>,
      code: `<FieldLabel>Billing contact</FieldLabel>`,
    },
    {
      name: "Hint for a custom control",
      description: "Tell people where their answer will show up, in one short sentence under the control.",
      render: () => <FieldDescription>Clients see this name on every invoice.</FieldDescription>,
      code: `<FieldDescription>Clients see this name on every invoice.</FieldDescription>`,
    },

    {
      name: "Message for a missing value",
      description: "Place FieldError inside a field; it stays hidden until that field is invalid.",
      render: () => (
        <ColorField aria-label="Brand color" isInvalid>
          <FieldError>Choose a brand color before you send the invoice.</FieldError>
        </ColorField>
      ),
      code: `// Inside a field with isInvalid; on its own it shows nothing.
<FieldError>Choose a brand color before you send the invoice.</FieldError>`,
    },
  ],
);

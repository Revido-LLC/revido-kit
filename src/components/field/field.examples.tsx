"use client";

import { Input, TextField } from "react-aria-components";
import InvoiceReference from "./field-description.recipe";
import InvalidReference from "./field-error.recipe";
import { defineExamples } from "../../lib/examples";
import { FieldDescription, FieldError, FieldLabel, fieldControlVariants, fieldInputClassName, fieldStyles } from "./field";

export const { meta, examples } = defineExamples(
  {
    component: "FieldLabel",
    keyboard: ["The label adds no focus stop; Tab reaches the associated control, which owns keyboard input."],
    category: "forms",
    status: "stable",
    description:
      "The label, description and error rows every Kit form control shares: 12px medium label, 12px tertiary help, 12px destructive error.",
    whenToUse: [
      "Building a custom field on a React Aria field component (TextField, ColorField…) so it matches Kit fields.",
      "Most of the time you don't: Select, ComboBox, NumberField, SearchField and DatePicker take `label`, `description` and `errorMessage` props.",
    ],
    whenNotToUse: ["Section titles or headings — use a heading.", "Standalone captions — use text-foreground-tertiary text."],
    tokens: ["foreground-secondary", "foreground-tertiary", "destructive", "input", "radius-control", "size-control"],
    subcomponents: ["FieldDescription", "FieldError"],
    subcomponentPreviews: {FieldDescription: "Help text", FieldError: "Field anatomy"},
    related: ["Label", "TextField", "Select", "NumberField"],
    preview: () => (
      <TextField className="flex w-full items-center gap-3" defaultValue="INV-26">
        <FieldLabel className="shrink-0">Reference</FieldLabel>
        <div className={fieldControlVariants() + " min-w-0 flex-1"}>
          <Input className={fieldInputClassName} />
        </div>
      </TextField>
    ),
    controls: {
      label: { type: "text", default: "Invoice reference" },
      description: { type: "text", default: "Shown on the PDF." },
      invalid: { type: "boolean", default: false },
      required: { type: "boolean", default: false },
    },
    playground: ({ label, description, invalid, required }) => (
      <TextField className={fieldStyles.root + " w-(--size-step-72)"} isInvalid={invalid} isRequired={required}>
        <FieldLabel>{label}</FieldLabel>
        <div className={fieldControlVariants()}>
          <Input className={fieldInputClassName} />
        </div>
        {description ? <FieldDescription>{description}</FieldDescription> : null}
        <FieldError>Enter a reference.</FieldError>
      </TextField>
    ),
  },
  [
    {
      name: "Help text",
      description: "Connect a visible instruction to its field so it is announced when the input receives focus.",
      recipeFile: "field-description.recipe.tsx",
      render: () => <InvoiceReference />,
      code: `<TextField className={fieldStyles.root}>
  <FieldLabel>Invoice reference</FieldLabel>
  <div className={fieldControlVariants()}><Input className={fieldInputClassName} /></div>
  <FieldDescription>Shown on the PDF.</FieldDescription>
</TextField>`,
    },
    {
      name: "Field anatomy",
      description: "Label, control, description, error — wired with aria-labelledby/-describedby by React Aria.",
      recipeFile: "field-error.recipe.tsx",
      render: () => <InvalidReference />,
      code: `<TextField className={fieldStyles.root} isInvalid>
  <FieldLabel>Invoice reference</FieldLabel>
  <div className={fieldControlVariants()}><Input className={fieldInputClassName} /></div>
  <FieldDescription>Shown on the PDF.</FieldDescription>
  <FieldError>Enter a full reference.</FieldError>
</TextField>`,
    },
    {
      name: "Compact control",
      description: "28px frame for filters and table cells.",
      render: () => (
        <TextField className={fieldStyles.root + " w-(--size-step-56)"} aria-label="Filter">
          <div className={fieldControlVariants({ size: "compact" })}>
            <Input className={fieldInputClassName} placeholder="Filter…" />
          </div>
        </TextField>
      ),
      code: `<div className={fieldControlVariants({ size: "compact" })}>…</div>`,
    },

    { name: "Literal anatomy 1", description: "Static component anatomy; bind events in the consuming app.", render: () => (<FieldLabel>Name</FieldLabel>), code: "<FieldLabel>Name</FieldLabel>" },
    { name: "Literal anatomy 2", description: "Static component anatomy; bind events in the consuming app.", render: () => (<FieldDescription>Use a short descriptive name.</FieldDescription>), code: "<FieldDescription>Use a short descriptive name.</FieldDescription>" },

    { name: "Static anatomy", description: "A literal starting point; bind selection and validation in the consuming app.", render: () => (<FieldError>Choose a value.</FieldError>), code: "<FieldError>Choose a value.</FieldError>" },
  ],
);

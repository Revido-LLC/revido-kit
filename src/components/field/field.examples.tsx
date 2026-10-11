import { Input, TextField } from "react-aria-components";
import { defineExamples } from "../../lib/examples";
import { FieldDescription, FieldError, FieldLabel, fieldControlVariants, fieldInputClassName, fieldStyles } from "./field";

export const { meta, examples } = defineExamples(
  {
    component: "FieldLabel",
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
    related: ["Label", "TextField", "Select", "NumberField"],
    controls: {
      label: { type: "text", default: "Invoice reference" },
      description: { type: "text", default: "Shown on the PDF." },
      invalid: { type: "boolean", default: false },
      required: { type: "boolean", default: false },
    },
    playground: ({ label, description, invalid, required }) => (
      <TextField className={fieldStyles.root + " w-72"} isInvalid={invalid} isRequired={required}>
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
      name: "Field anatomy",
      description: "Label, control, description, error — wired with aria-labelledby/-describedby by React Aria.",
      render: () => (
        <TextField className={fieldStyles.root + " w-72"} defaultValue="INV-" isInvalid>
          <FieldLabel>Invoice reference</FieldLabel>
          <div className={fieldControlVariants()}>
            <Input className={fieldInputClassName} />
          </div>
          <FieldDescription>Shown on the PDF.</FieldDescription>
          <FieldError>Enter a full reference.</FieldError>
        </TextField>
      ),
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
        <TextField className={fieldStyles.root + " w-56"} aria-label="Filter">
          <div className={fieldControlVariants({ size: "compact" })}>
            <Input className={fieldInputClassName} placeholder="Filter…" />
          </div>
        </TextField>
      ),
      code: `<div className={fieldControlVariants({ size: "compact" })}>…</div>`,
    },
  ],
);

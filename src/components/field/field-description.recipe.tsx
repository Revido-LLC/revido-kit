"use client";

import { Input, TextField } from "react-aria-components";
import { FieldDescription, FieldLabel, fieldControlVariants, fieldInputClassName, fieldStyles } from "@revido-llc/kit";

export default function InvoiceReference() {
  return (
  <TextField className={fieldStyles.root + " w-full max-w-(--size-step-72)"} defaultValue="INV-26">
    <FieldLabel>Invoice reference</FieldLabel>
    <div className={fieldControlVariants()}><Input className={fieldInputClassName} /></div>
    <FieldDescription>Shown on the PDF.</FieldDescription>
  </TextField>
  );
}

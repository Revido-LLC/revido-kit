"use client";

import { Input, TextField } from "react-aria-components";
import { FieldDescription, FieldLabel, fieldControlVariants, fieldInputClassName, fieldStyles, FieldError } from "@revido/kit";

export default function InvalidReference() {
  return (
  <TextField className={fieldStyles.root + " w-(--size-step-72) max-w-full"} defaultValue="INV-" isInvalid>
    <FieldLabel>Invoice reference</FieldLabel>
    <div className={fieldControlVariants()}>
      <Input className={fieldInputClassName} />
    </div>
    <FieldDescription>Shown on the PDF.</FieldDescription>
    <FieldError>Enter a full reference.</FieldError>
  </TextField>
  );
}

"use client";

import { ColorField, Input } from "react-aria-components";
import { FieldDescription, FieldError, FieldLabel, fieldControlVariants, fieldInputClassName, fieldStyles } from "@revido/kit";

export default function InvalidColor() {
  return (
  <ColorField className={fieldStyles.root + " w-(--size-step-72) max-w-full"} isInvalid>
    <FieldLabel>Brand color</FieldLabel>
    <div className={fieldControlVariants()}>
      <Input className={fieldInputClassName} placeholder="#4460E6" />
    </div>
    <FieldDescription>Shown on your invoices.</FieldDescription>
    <FieldError>Enter a full color code.</FieldError>
  </ColorField>
  );
}

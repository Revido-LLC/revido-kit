"use client";

import { useId } from "react";
import { FieldDescription, FieldLabel, fieldStyles, Input } from "@revido/kit";

export default function InvoiceReference() {
  const id = useId();
  return (
  <div className={fieldStyles.root + " w-full max-w-(--size-step-72)"}>
    <FieldLabel htmlFor={id}>Invoice reference</FieldLabel>
    <Input id={id} aria-describedby={id + "-help"} defaultValue="INV-26" />
    <FieldDescription id={id + "-help"}>Shown on the PDF.</FieldDescription>
  </div>
  );
}

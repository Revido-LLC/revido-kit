"use client";

import { FieldDescription, FieldLabel, fieldStyles, Input } from "@revido/kit";

export default function InvoiceReference() {
  return (
  <div className={fieldStyles.root + " w-full max-w-(--size-step-72)"}>
    <FieldLabel htmlFor="invoice-reference">Invoice reference</FieldLabel>
    <Input id="invoice-reference" aria-describedby="invoice-reference-help" defaultValue="INV-26" />
    <FieldDescription id="invoice-reference-help">Shown on the PDF.</FieldDescription>
  </div>
  );
}

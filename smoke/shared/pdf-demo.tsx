"use client";

/** The same PDF preview in both fixture apps. Only the Next.js app installs pdf.js and sets a loader. */
import { useState } from "react";
import { Button, FilePreviewDialog } from "@revido/kit";
import { pdfFile } from "./pdf-file";

export function PdfDemo() {
  const [blob, setBlob] = useState<Blob>();
  return (
    <div className="p-6">
      <Button onPress={() => setBlob(pdfFile(["1 0 0", "0 0 1"]))}>Preview invoice</Button>
      <FilePreviewDialog
        isOpen={blob !== undefined}
        onOpenChange={(isOpen) => { if (!isOpen) setBlob(undefined); }}
        title="Invoice"
        name="invoice.pdf"
        type="application/pdf"
        blob={blob}
        onDownload={() => {}}
      />
    </div>
  );
}

"use client";

import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { FilePreview } from "./file-preview";

const image = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="#e8ecf8"/><circle cx="600" cy="400" r="220" fill="#3b5bdb"/></svg>');
const text = "data:text/plain;charset=utf-8," + encodeURIComponent("Order 1042\nQuantity: 3\nDelivery: Friday");

export const { meta, examples } = defineExamples({
  component: "FilePreview",
  samples: {
    FilePreview: `<FilePreview src="/files/report.pdf" name="report.pdf" type="application/pdf" maxPages={3} />`,
  }, category: "data-display", status: "stable",
  keyboard: ["Tab reaches the preview scroller and zoom controls. Arrow keys scroll focused content; Enter or Space activates zoom buttons.", "Without a PDF loader the browser's own viewer handles keys inside its frame."],
  description: "In-app previewer for PDFs (browser viewer, or full pages with zoom once setPdfLoader is called), images (click to zoom), video, audio and text.",
  whenToUse: ["Previewing an attachment or uploaded file inside a Dialog or pane without leaving the app."],
  whenNotToUse: ["Attachment lists and thumbnails — use an attachment chip that opens this previewer.", "Editing documents."],
  tokens: ["background-raised", "background-sunken", "border", "border-border-subtle", "shadow-card"], related: ["Dialog", "EmptyState", "FilePreviewDialog"],
  preview: () => <div className="flex h-(--size-step-64)"><FilePreview src={image} name="photo.svg" type="image/svg+xml" /></div>,
}, [
  { name: "Image",
  description: "Shows image with FilePreview. Use it for previewing an attachment or uploaded file inside a Dialog or pane without leaving the app.", render: () => <div className="flex h-(--size-step-72)"><FilePreview src={image} name="photo.svg" type="image/svg+xml" /></div>, code: `<FilePreview src={objectUrl} name="photo.jpg" type="image/jpeg" />` },
  { name: "Text",
  description: "Shows text with FilePreview. Use it for previewing an attachment or uploaded file inside a Dialog or pane without leaving the app.", render: () => <div className="flex h-(--size-step-40)"><FilePreview src={text} name="order.txt" type="text/plain" /></div>, code: `<FilePreview src={objectUrl} name="order.txt" type="text/plain" blob={textBlob} />` },
  { name: "PDF in a dialog body",
  description: "Shows a PDF from its bytes in a dialog. Use it with setPdfLoader so every browser, phones included, gets the same viewer.", render: () => <p className="text-body text-foreground-secondary">Pass the PDF as a blob. It opens in the browser's own viewer, or as pages at the container width once the app calls setPdfLoader.</p>, code: `<DialogBody>
  <div className="flex h-[80vh] flex-col">
    <FilePreview src={pdfUrl} blob={pdfBlob} name="invoice.pdf" type="application/pdf" fallback={<Button href={pdfUrl} download>Download</Button>} />
  </div>
</DialogBody>` },
  { name: "Unsupported type",
  description: "Shows unsupported type with FilePreview. Use it for previewing an attachment or uploaded file inside a Dialog or pane without leaving the app.", render: () => <div className="flex h-(--size-step-40)"><FilePreview src="#" name="archive.zip" type="application/zip" fallback={<Button variant="secondary">Download</Button>} /></div>, code: `<FilePreview src={url} name="archive.zip" fallback={<Button variant="secondary">Download</Button>} />` },
]);

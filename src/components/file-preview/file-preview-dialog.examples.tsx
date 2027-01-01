"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { FilePreviewDialog } from "./file-preview-dialog";

const image =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="#e8ecf8"/><circle cx="600" cy="400" r="220" fill="#3b5bdb"/></svg>',
  );

function PreviewTriggerExample({
  buttonLabel,
  title,
  name,
  type,
  description,
  size,
  status = "ready",
  errorMessage,
  src,
  text,
}: {
  buttonLabel: string;
  title: string;
  name: string;
  type: string;
  description?: string;
  size?: number;
  status?: "loading" | "ready" | "error";
  errorMessage?: string;
  src?: string;
  text?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" size="sm" onPress={() => setOpen(true)}>
        {buttonLabel}
      </Button>
      <FilePreviewDialog
        isOpen={open}
        onOpenChange={setOpen}
        title={title}
        name={name}
        type={type}
        description={description}
        size={size}
        status={status as "loading" | "ready" | "error"}
        errorMessage={errorMessage}
        src={src}
        text={text}
        onDownload={() => {}}
      />
    </>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "FilePreviewDialog",
    samples: {
      FilePreviewDialog: `const [isOpen, setIsOpen] = useState(true);

<FilePreviewDialog isOpen={isOpen} onOpenChange={setIsOpen} title="Report" name="report.pdf" src="/files/report.pdf" type="application/pdf" />`,
    },
    category: "overlays",
    status: "beta",
    description:
      "Spotlight preview dialog wrapping FilePreview with a file-type badge, metadata subtitle, loading/error states, and download action.",
    whenToUse: [
      "Opening a project file, attachment, or signed PDF in a focused modal without leaving the list.",
    ],
    whenNotToUse: [
      "Embedding a preview inline inside a pane — use FilePreview directly.",
      "Editing documents or collecting file uploads — use FileDropZone.",
    ],
    keyboard: [
      "Escape closes the dialog.",
      "Tab moves through Close, Download, and zoom controls.",
    ],
    tokens: [
      "background-raised",
      "background-sunken",
      "border",
      "radius-card",
      "radius-dialog",
    ],
    related: ["FilePreview", "Dialog", "EmptyState", "Notice", "Badge"],
    preview: () => (
      <PreviewTriggerExample
        buttonLabel="Preview file"
        title="Release notes"
        name="release-notes.txt"
        type="text/plain"
        size={2048}
        text="Release 2.4 summary"
      />
    ),
    controls: {
      status: {
        type: "select",
        options: ["ready", "loading", "error"] as const,
        default: "ready",
      },
    },
    playground: ({ status }) => (
      <PreviewTriggerExample
        buttonLabel="Preview file"
        title="Release notes"
        name="release-notes.txt"
        type="text/plain"
        description="Summary of the latest delivery."
        size={2048}
        status={status as "loading" | "ready" | "error"}
        errorMessage="The file could not be loaded from storage."
        text={"Release 2.4\n- Improved document previews\n- Added category chips"}
      />
    ),
  },
  [
    {
      name: "Image spotlight",
      description: "Shows an image inside the spotlight dialog with type badge and metadata.",
      render: () => (
        <PreviewTriggerExample
          buttonLabel="Preview image"
          title="Brand mark"
          name="brand-mark.svg"
          type="image/svg+xml"
          description="Approved vector mark."
          size={4096}
          src={image}
        />
      ),
      code: `<FilePreviewDialog isOpen={open} onOpenChange={setOpen} title="Brand mark" name="brand-mark.svg" type="image/svg+xml" src={url} onDownload={download} />`,
    },
    {
      name: "Text spotlight",
      description: "Shows preloaded plain text inside the unified bordered preview frame.",
      render: () => (
        <PreviewTriggerExample
          buttonLabel="Preview text"
          title="Order summary"
          name="order.txt"
          type="text/plain"
          size={512}
          text={"Order 1042\nQuantity: 3\nDelivery: Friday"}
        />
      ),
      code: `<FilePreviewDialog isOpen={open} onOpenChange={setOpen} title="Order summary" name="order.txt" type="text/plain" text={text} />`,
    },
    {
      name: "Error state",
      description: "Explains clearly why a file could not be loaded.",
      render: () => (
        <PreviewTriggerExample
          buttonLabel="Preview missing file"
          title="MVP scope summary"
          name="mvp-scope.pdf"
          type="application/pdf"
          description="Included in the launch milestone."
          size={128000}
          status="error"
          errorMessage="This file is not stored in attachment storage yet (404)."
        />
      ),
      code: `<FilePreviewDialog isOpen={open} onOpenChange={setOpen} title="MVP scope" name="mvp-scope.pdf" type="application/pdf" status="error" errorMessage="File not found (404)." />`,
    },
    {
      name: "Unsupported type",
      description: "Shows an EmptyState fallback with the detected type and Download action.",
      render: () => (
        <PreviewTriggerExample
          buttonLabel="Preview archive"
          title="Assets bundle"
          name="assets.zip"
          type="application/zip"
          size={204800}
          src="#"
        />
      ),
      code: `<FilePreviewDialog isOpen={open} onOpenChange={setOpen} title="Assets bundle" name="assets.zip" type="application/zip" src="#" onDownload={download} />`,
    },
  ],
);

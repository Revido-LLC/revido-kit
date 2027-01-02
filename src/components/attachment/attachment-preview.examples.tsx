"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { AttachmentPreview, type AttachmentPreviewContent } from "./attachment-preview";
import type { AttachmentItem } from "./attachment-chip";

const file: AttachmentItem = { id: "notes", name: "q4-notes.md", type: "text/markdown", size: 100 };
const image: AttachmentItem = { id: "image", name: "sketch.svg", type: "image/svg+xml", size: 2048 };
const pdf: AttachmentItem = { id: "pdf", name: "report.pdf", type: "application/pdf", size: 12288 };
const sheet: AttachmentItem = { id: "sheet", name: "budget.csv", type: "text/csv", size: 512 };
const imageSrc = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="8" fill="currentColor" opacity=".12"/><circle cx="34" cy="35" r="7" fill="currentColor"/><path d="M14 74l22-23 13 13 14-18 19 25" fill="none" stroke="currentColor"/></svg>');

function PreviewDemo({ variants }: { variants: Array<{ label: string; item: AttachmentItem; content: AttachmentPreviewContent }> }) {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(true);
  const current = variants[selected]!;
  return <div className="flex flex-col gap-3">
    {variants.length > 1 ? <div className="flex gap-2">{variants.map((variant, index) => <Button key={variant.label} variant="secondary" size="sm" onPress={() => { setSelected(index); setOpen(true); }}>{variant.label}</Button>)}</div> : null}
    <AttachmentPreview item={open ? current.item : null} content={current.content} onOpenChange={setOpen} downloadHref={current.item.href} />
  </div>;
}

export const { meta, examples } = defineExamples(
  {
    component: "AttachmentPreview",
    samples: {
      AttachmentPreview: `<AttachmentPreview
  item={{ id: "notes", name: "notes.txt", type: "text/plain", size: 1200 }}
  content={{ kind: "text", text: "Call the supplier on Monday." }}
  onOpenChange={() => {}}
/>`,
    },
    category: "overlays",
    status: "beta",
    description: "A focused dialog that previews app-supplied file content from a conversation attachment.",
    whenToUse: ["Open a sent file card or draft chip without leaving the conversation.", "Show app-supplied images, PDFs, text and spreadsheet data."],
    whenNotToUse: ["Show upload progress in a composer — use AttachmentChip.", "Fetch or parse files inside Kit components."],
    keyboard: ["Escape — close the preview.", "Left and Right arrows — move between files when navigation is supplied.", "Tab — move through download, close and sheet controls."],
    tokens: ["popover", "foreground", "foreground-tertiary", "border", "background-raised", "radius-dialog"],
    related: ["AttachmentCard", "AttachmentChip", "Dialog", "Skeleton", "EmptyState"],
    preview: () => <PreviewDemo variants={[{ label: "Loading", item: file, content: { kind: "loading" } }]} />,
    controls: { kind: { type: "select", options: ["error", "loading", "unavailable"], default: "error" } },
    playground: ({ kind }) => <PreviewDemo variants={[{ label: kind, item: file, content: kind === "loading" ? { kind: "loading" } : kind === "unavailable" ? { kind: "unavailable" } : { kind: "error", message: "The preview could not be loaded.", onRetry: () => {} } }]} />,
  },
  [
    {
      name: "Plain text",
      description: "Wrapped monospace text stays readable and signals a truncated response.",
      render: () => <PreviewDemo variants={[{ label: "Text", item: file, content: { kind: "text", text: "Q4 planning notes\nReview open work and next steps.", truncated: true } }]} />,
      code: `import { AttachmentPreview, type AttachmentItem } from "@revido/kit";

const [file, setFile] = useState<AttachmentItem | null>(null);
<AttachmentPreview item={file} content={{ kind: "text", text: fileText }}
  onOpenChange={(open) => { if (!open) setFile(null); }} />`,
    },
    {
      name: "Markdown",
      description: "Markdown uses the Kit read-only renderer so headings and rich text remain safe.",
      render: () => <PreviewDemo variants={[{ label: "Markdown", item: file, content: { kind: "text", format: "markdown", text: "# Q4 notes\n\nReview **open work** and next steps." } }]} />,
      code: '<AttachmentPreview item={file} content={{ kind: "text", format: "markdown", text: markdown }} onOpenChange={setOpen} />',
    },
    {
      name: "Two-sheet table",
      description: "Sheet tabs switch between static, scrollable table previews.",
      render: () => <PreviewDemo variants={[{ label: "Table", item: sheet, content: { kind: "table", sheets: [{ name: "Sales", columns: ["Region", "Total"], rows: [["North", "120"], ["South", "90"]] }, { name: "Costs", columns: ["Category", "Amount"], rows: [["Travel", "30"]] }] } }]} />,
      code: '<AttachmentPreview item={file} content={{ kind: "table", sheets: fileSheets }} onOpenChange={setOpen} />',
    },
    {
      name: "Image and PDF",
      description: "The image fits the dialog; the PDF includes a new-tab fallback.",
      render: () => <PreviewDemo variants={[{ label: "Image", item: image, content: { kind: "image", src: imageSrc, alt: "Sketch" } }, { label: "PDF", item: pdf, content: { kind: "pdf", src: "/report.pdf" } }]} />,
      code: '<AttachmentPreview item={file} content={{ kind: "image", src: file.previewUrl, alt: file.name }} onOpenChange={setOpen} />',
    },
    {
      name: "Loading and error",
      description: "A skeleton becomes an actionable error when the application reports a failure.",
      render: () => <PreviewDemo variants={[{ label: "Error", item: file, content: { kind: "error", message: "The preview could not be loaded.", onRetry: () => {} } }, { label: "Loading", item: file, content: { kind: "loading" } }]} />,
      code: '<AttachmentPreview item={file} content={{ kind: "error", message: error, onRetry: retry }} onOpenChange={setOpen} />',
    },
  ],
);

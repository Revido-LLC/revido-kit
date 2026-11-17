import { defineExamples } from "../../lib/examples";
import { AttachmentCard } from "./attachment-card";

const imagePreview = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect x="8" y="8" width="80" height="80" rx="8" fill="none" stroke="currentColor"/><circle cx="34" cy="35" r="7" fill="none" stroke="currentColor"/><path d="M14 74l22-23 13 13 14-18 19 25" fill="none" stroke="currentColor"/></svg>');
const files = {
  PDF: { id: "report", name: "quarterly-financial-report.pdf", type: "application/pdf", size: 12288, href: "/report.pdf" },
  Markdown: { id: "notes", name: "meeting-notes.md", type: "text/markdown", size: 100, href: "/notes.md" },
  Image: { id: "image", name: "sketch.svg", type: "image/svg+xml", size: 2048, previewUrl: imagePreview },
};

export const { meta, examples } = defineExamples(
  {
    component: "AttachmentCard",
    category: "data-display",
    status: "beta",
    description: "A sent file card with a type and size, or a thumbnail when an image preview is available.",
    whenToUse: ["Show a sent file below message text.", "Show an image thumbnail when a preview URL is available."],
    whenNotToUse: ["Draft uploads that need progress, retry or remove controls — use AttachmentChip.", "A full file inspector with rich document contents."],
    keyboard: ["Tab — focus a card or thumbnail.", "Enter — open a linked file in a new tab."],
    tokens: ["background-raised", "muted", "border", "foreground-tertiary", "radius-card", "radius-control"],
    related: ["AttachmentChip", "AttachmentList", "Message"],
    preview: () => <AttachmentCard item={files.PDF} />,
    controls: { kind: { type: "select", options: ["PDF", "Markdown", "Image"], default: "PDF" } },
    playground: ({ kind }) => <AttachmentCard item={files[kind as keyof typeof files]} />,
  },
  [
    {
      name: "PDF link",
      description: "A type tile, middle-truncated name, and size form one accessible download link.",
      render: () => <AttachmentCard item={files.PDF} />,
      code: '<AttachmentCard item={{ id: "report", name: "quarterly-financial-report.pdf", type: "application/pdf", size: 12288, href: "/report.pdf" }} />',
    },
    {
      name: "Markdown file",
      description: "The card keeps the extension visible and reads the file kind before its size.",
      render: () => <AttachmentCard item={files.Markdown} />,
      code: '<AttachmentCard item={{ id: "notes", name: "meeting-notes.md", type: "text/markdown", size: 100, href: "/notes.md" }} />',
    },
    {
      name: "Image thumbnail",
      description: "An image preview URL shows a named thumbnail instead of a file card.",
      render: () => <AttachmentCard item={files.Image} />,
      code: '<AttachmentCard item={{ id: "image", name: "sketch.svg", type: "image/svg+xml", size: 2048, previewUrl: file.previewUrl }} />',
    },
    {
      name: "Opening card",
      description: "A preview callback turns the whole card into a named button.",
      render: () => <AttachmentCard item={files.Markdown} onOpen={() => {}} />,
      code: '<AttachmentCard item={file} onOpen={setPreviewItem} />',
    },
    {
      name: "Unlinked file",
      description: "A sent file without a URL remains focusable text.",
      render: () => <AttachmentCard item={{ id: "draft", name: "summary.csv", type: "text/csv", size: 340 }} />,
      code: '<AttachmentCard item={{ id: "draft", name: "summary.csv", type: "text/csv", size: 340 }} />',
    },
  ],
);

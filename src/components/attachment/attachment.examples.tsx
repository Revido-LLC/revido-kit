"use client";

import { defineExamples } from "../../lib/examples";
import { AttachmentChip, type AttachmentItem } from "./attachment-chip";
import { AttachmentList } from "./attachment-list";

const report: AttachmentItem = { id: "report", name: "quarterly-financial-report.pdf", type: "application/pdf", size: 3.4 * 1024 * 1024 };

export const { meta, examples } = defineExamples(
  {
    component: "AttachmentChip",
    samples: {
      AttachmentChip: `<AttachmentChip item={{ id: "report", name: "report.pdf", type: "application/pdf", size: 248000 }} />`,
      AttachmentList: `<AttachmentList
  items={[
    { id: "report", name: "report.pdf", type: "application/pdf", size: 248000 },
    { id: "notes", name: "notes.txt", type: "text/plain", size: 1200 },
  ]}
/>`,
    },
    category: "data-display",
    status: "beta",
    description: "Compact draft chips and sent file cards with type and size.",
    whenToUse: ["Show queued files beside a draft or cards below a sent message.", "Offer retry and remove actions for queued files."],
    whenNotToUse: ["Use a full preview when inspecting the file contents.", "Use a link alone when file metadata is unnecessary."],
    keyboard: ["Tab — focus the file link or available actions.", "Enter or Space — activate a focused action."],
    tokens: ["background-raised", "foreground-tertiary", "border", "danger", "radius-control"],
    related: ["AttachmentList", "EditorComposer", "Message", "Button", "Tooltip"],
    subcomponents: ["AttachmentList"],
    preview: () => <AttachmentChip item={report} />,
    controls: {
      status: { type: "select", options: ["ready", "uploading", "error"], default: "ready" },
    },
    playground: ({ status }) => <AttachmentChip item={{ ...report, status: status as AttachmentItem["status"], progress: 48, error: "Upload failed" }} onRemove={() => {}} onRetry={() => {}} />,
  },
  [
    {
      name: "Ready draft",
      description: "A queued document with a remove action.",
      render: () => <AttachmentChip item={report} onRemove={() => {}} />,
      code: `<AttachmentChip item={file} onRemove={() => removeFile(file.id)} />`,
    },
    {
      name: "Uploading",
      description: "A spinner and progress value identify the active upload.",
      render: () => <AttachmentChip item={{ ...report, status: "uploading", progress: 48 }} onRemove={() => {}} />,
      code: `<AttachmentChip item={{ ...file, status: "uploading", progress: 48 }} onRemove={cancelUpload} />`,
    },
    {
      name: "Failed upload",
      description: "An error description accompanies retry and remove actions.",
      render: () => <AttachmentChip item={{ ...report, status: "error", error: "Upload failed" }} onRetry={() => {}} onRemove={() => {}} />,
      code: `<AttachmentChip item={{ ...file, status: "error", error: uploadError }} onRetry={retryUpload} onRemove={removeFile} />`,
    },
    {
      name: "Sent file cards",
      description: "Read-only cards show file kinds and sizes below a sent message.",
      render: () => <AttachmentList variant="card" items={[{ ...report, href: "/report.pdf" }, { id: "notes", name: "notes.md", type: "text/markdown", size: 2048, href: "/notes.md" }]} />,
      code: `<AttachmentList variant="card" items={message.attachments} />`,
    },
  ],
);

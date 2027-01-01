"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { FileDropZone } from "./file-drop-zone";

function Attachments() {
  const [files, setFiles] = useState<File[]>([]);
  return <div className="w-(--size-step-80) max-w-full flex flex-col gap-3"><FileDropZone label="Proposal attachments" accept={[".pdf", "image/*"]} maxSize={5_000_000} onFiles={setFiles} />
    <ul aria-label="Chosen attachments" className="text-xs text-foreground-secondary">{files.map((file, index) => <li key={index}>{file.name}</li>)}</ul></div>;
}

export const { meta, examples } = defineExamples({
  component: "FileDropZone", category: "forms", status: "beta",
  description: "Accessible file drop and chooser with shared type and size validation.",
  whenToUse: ["Collect attachments or import files before application-owned upload."],
  whenNotToUse: ["Upload progress and existing attachments need a separate file list."],
  keyboard: ["Tab to Choose files; Enter or Space opens the system file chooser.", "React Aria keyboard drag/drop also supports dropping file items."],
  tokens: ["background-raised", "input", "ring", "radius-card", "destructive"], related: ["Button", "AttachmentChip"],
  preview: () => <FileDropZone label="Attachments" onFiles={() => {}} className="w-full" />,
  controls: { disabled: { type: "boolean", default: false }, multiple: { type: "boolean", default: true } },
  playground: ({ disabled, multiple }) => <FileDropZone label="Attachments" isDisabled={disabled} multiple={multiple} accept={[".pdf", "image/*"]} maxSize={5_000_000} onFiles={() => {}} />,
}, [
  { name: "File types",
  description: "Shows file types with FileDropZone. Use it to collect attachments or import files before application-owned upload.", render: () => <div className="flex flex-wrap gap-4"><FileDropZone label="Images" accept={["image/*"]} onFiles={() => {}} /><FileDropZone label="CSV import" accept={[".csv"]} multiple={false} onFiles={() => {}} /></div>,
    code: `<FileDropZone label="CSV import" accept={[".csv"]} multiple={false} onFiles={importFiles} />` },
  { name: "Disabled",
  description: "Shows disabled with FileDropZone. Use it to collect attachments or import files before application-owned upload.", render: () => <FileDropZone label="Attachments" isDisabled onFiles={() => {}} />,
    code: `<FileDropZone label="Attachments" isDisabled onFiles={uploadFiles} />` },
  { name: "Proposal attachments",
  description: "Shows proposal attachments with FileDropZone. Use it to collect attachments or import files before application-owned upload.", render: () => <Attachments />,
    code: `<FileDropZone label="Proposal attachments" accept={[".pdf", "image/*"]} maxSize={5_000_000} onFiles={setFiles} />` },
]);

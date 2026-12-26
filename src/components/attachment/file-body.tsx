"use client";

import { CircleAlert } from "lucide-react";
import { useState, type ReactNode } from "react";
import { fileTile, fileTone, chipText } from "../../lib/chip-styles";
import { cn } from "../../lib/cn";
import { Spinner } from "../spinner/spinner";
import type { AttachmentItem } from "./attachment-chip";
import { attachmentIcon, isImageFile } from "./attachment-utils";

/** Whether the file has a picture to show, and what to do when it does not load. */
export function useFilePicture(item: AttachmentItem) {
  const [failedUrl, setFailedUrl] = useState<string>();
  return {
    pictureUrl: item.previewUrl && isImageFile(item.type, item.name) && failedUrl !== item.previewUrl ? item.previewUrl : undefined,
    onPictureError: () => setFailedUrl(item.previewUrl),
  };
}

function toneOf({ type, name }: AttachmentItem): keyof typeof fileTone {
  const mime = type.toLowerCase();
  const extension = name.toLowerCase().split(".").pop() ?? "";
  if (mime === "application/pdf" || extension === "pdf") return "pdf";
  if (/spreadsheet|excel|csv/.test(mime) || /^(xlsx?|csv|ods)$/.test(extension)) return "sheet";
  if (/wordprocessingml|msword/.test(mime) || /^(docx?|odt)$/.test(extension)) return "text";
  return isImageFile(type, name) ? "image" : "other";
}

/** The 36px tile of a file: its picture, its kind on a tint, or how the upload is going. */
export function FileTile({ item, picture }: { item: AttachmentItem; picture?: ReactNode }) {
  const status = item.status ?? "ready";
  const Icon = status === "error" ? CircleAlert : attachmentIcon(item.type, item.name);
  if (status === "ready" && picture) return <span data-slot="file-tile" className={cn(fileTile, "bg-muted")}>{picture}</span>;
  return (
    <span aria-hidden data-slot="file-tile" className={cn(fileTile, status === "error" ? fileTone.pdf : status === "uploading" ? fileTone.other : fileTone[toneOf(item)])}>
      {status === "uploading" ? <Spinner size="sm" label="" /> : <Icon />}
    </span>
  );
}

/** Name over details: the text beside the tile. */
export function FileText({ name, shortName, children, className }: { name: string; shortName: string; children: ReactNode; className?: string }) {
  return (
    <span className="flex min-w-0 flex-col text-start">
      <span data-slot="attachment-name" title={name} className={cn(chipText, "text-body font-medium text-foreground")}>{shortName}</span>
      <span data-slot="attachment-detail" className={cn(chipText, "text-xs font-normal text-foreground-tertiary tabular-nums", className)}>{children}</span>
    </span>
  );
}

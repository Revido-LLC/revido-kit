"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { RotateCcw, X } from "lucide-react";
import type { HTMLAttributes, Ref } from "react";
import { useLocale } from "react-aria";
import { Button as AriaButton, Link as AriaLink } from "react-aria-components";
import { chipSurface, fileFrame, filePadding, pressableFrame } from "../../lib/chip-styles";
import { cn } from "../../lib/cn";
import { chipRemoveButton } from "../../lib/surface-styles";
import { Button } from "../button/button";
import { formatFileSize, middleName } from "./attachment-utils";
import { FileText, FileTile, useFilePicture } from "./file-body";

export interface AttachmentItem {
  /** Stable identity for list actions. */
  id: string;
  /** File name shown in the chip. */
  name: string;
  /** MIME type, used for the icon and the accessible description. */
  type: string;
  /** Bytes. */
  size: number;
  /** `uploading` shows progress; `error` shows `error` text and a retry if `onRetry` is given. @default "ready" */
  status?: "uploading" | "ready" | "error";
  /** 0–100 while uploading. */
  progress?: number;
  /** Explanation of an upload failure. */
  error?: string;
  /** Optional link to open or download the file (sent messages). */
  href?: string;
  /** Optional image preview URL for a sent card or composer chip. */
  previewUrl?: string;
}

export interface AttachmentChipProps extends HTMLAttributes<HTMLSpanElement> {
  /** File represented by this chip. */
  item: AttachmentItem;
  /** Remove this draft file. Omit for read-only messages. */
  onRemove?: () => void;
  /** Retry this failed upload. */
  onRetry?: () => void;
  /** Open the file in an application-owned preview. */
  onOpen?: (item: AttachmentItem) => void;
  /** Accessible open name. Pass a translation for non-English UIs. @default `Open ${item.name}` */
  openLabel?: string;
  /** Accessible remove name. Pass a translation for non-English UIs. @default `Remove ${item.name}` */
  removeLabel?: string;
  /** Extra classes for the remove control; the shared remove button is always applied. */
  removeButtonClassName?: string;
  /** Accessible retry name. Pass a translation for non-English UIs. @default `Retry ${item.name}` */
  retryLabel?: string;
  /** Ref to the root chip. */
  ref?: Ref<HTMLSpanElement>;
}

/**
 * Compact file summary for drafts and sent messages: a tile in the color of its
 * kind, the name and the size. Use it for one file in an AttachmentList; use a
 * larger file preview when the content itself matters.
 */
export function AttachmentChip({ item, onRemove, onRetry, onOpen, openLabel, removeLabel, removeButtonClassName, retryLabel, className, ref, ...props }: AttachmentChipProps) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const { pictureUrl, onPictureError } = useFilePicture(item);
  const status = item.status ?? "ready";
  const percent = Math.max(0, Math.min(100, item.progress ?? 0));
  const size = formatFileSize(item.size, locale);
  const pressable = Boolean(onOpen || item.href);
  const detail = status === "error" && item.error ? item.error : status === "uploading" ? (
    <>{size} · <span role="progressbar" aria-label={item.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>{new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(percent)}%</span></>
  ) : size;
  const body = <>
    <FileTile item={item} picture={pictureUrl ? <img src={pictureUrl} alt={item.name} onError={onPictureError} /> : null} />
    <FileText name={item.name} shortName={middleName(item.name)} className={status === "error" ? "text-destructive" : undefined}>{detail}</FileText>
  </>;
  const bodyClass = cn("flex min-w-0 items-center rounded-[inherit] outline-none", filePadding, (onRemove || (status === "error" && onRetry)) && "pe-1.5");
  return (
    <span
      ref={ref}
      data-slot="attachment-chip"
      data-status={status}
      aria-description={[item.type, status === "error" ? item.error : undefined].filter(Boolean).join("; ") || undefined}
      className={cn(fileFrame, status === "error" ? chipSurface.invalid : chipSurface.ring, pressable && pressableFrame, className)}
      {...props}
    >
      {onOpen ? (
        <AriaButton data-press="" aria-label={openLabel ?? t("Open {name}", { name: item.name })} onPress={() => onOpen(item)} className={cn(bodyClass, "cursor-pointer")}>{body}</AriaButton>
      ) : item.href ? (
        <AriaLink data-press="" href={item.href} aria-label={item.name} className={cn(bodyClass, "cursor-pointer")}>{body}</AriaLink>
      ) : <span className={bodyClass}>{body}</span>}
      {status === "error" && onRetry ? <Button variant="ghost" size="icon-xs" aria-label={retryLabel ?? t("Retry {name}", { name: item.name })} aria-description={item.error} onPress={onRetry}><RotateCcw aria-hidden /></Button> : null}
      {onRemove ? <span className="flex shrink-0 ps-0.5 pe-2"><button type="button" data-slot="attachment-remove" aria-label={removeLabel ?? t("Remove {name}", { name: item.name })} onClick={onRemove} className={cn(chipRemoveButton, removeButtonClassName)}><X aria-hidden /></button></span> : null}
    </span>
  );
}

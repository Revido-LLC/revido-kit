"use client";

import { useKitMessages } from "../../providers/kit-messages";
import type { KitMessageKey } from "../../lib/messages";
import type { HTMLAttributes, Ref } from "react";
import { mergeProps, useHover, useLocale, usePress } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { chipSurface, fileFrame, filePadding } from "../../lib/chip-styles";
import { cn } from "../../lib/cn";
import { formatFileSize, isImageFile, middleName } from "./attachment-utils";
import type { AttachmentItem } from "./attachment-chip";
import { FileText, FileTile, useFilePicture } from "./file-body";

export interface AttachmentCardProps extends Omit<HTMLAttributes<Element>, "children"> {
  /** Sent file represented by this card or thumbnail. */
  item: AttachmentItem;
  /** File kind shown alongside the size. Pass a translation for non-English UIs. @default derived from the MIME type and extension */
  typeLabel?: string;
  /** Open this file in an application-owned preview. */
  onOpen?: (item: AttachmentItem) => void;
  /** Accessible action name. Pass a translation for non-English UIs. @default `Open ${item.name}` */
  openLabel?: string;
  /** Ref to the card's link or focusable text root. */
  ref?: Ref<HTMLElement>;
}

/** Short file kind for the card's second line. Pass `typeLabel` to translate it. */
export function attachmentTypeLabel(item: AttachmentItem): string {
  const mime = item.type.toLowerCase();
  const extension = item.name.toLowerCase().split(".").pop() ?? "";
  if (extension === "md" || extension === "markdown" || mime === "text/markdown") return "MD";
  if (mime === "application/pdf" || extension === "pdf") return "PDF";
  if (mime === "text/csv" || extension === "csv") return "CSV";
  if (mime.includes("spreadsheet") || mime.includes("excel") || /^(xlsx?|ods)$/.test(extension)) return "Excel";
  if (mime.includes("wordprocessingml") || mime === "application/msword" || /^(docx?|odt)$/.test(extension)) return "Word";
  if (isImageFile(item.type, item.name)) return "Image";
  if (mime.startsWith("text/") || /^(txt|rtf)$/.test(extension)) return "Text";
  return "File";
}

/** A sent file card or image thumbnail. Use below message text; draft uploads use AttachmentChip. */
export function AttachmentCard({ item, typeLabel, onOpen, openLabel, className, ref, ...props }: AttachmentCardProps) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const { pressProps, isPressed } = usePress({ onPress: () => onOpen?.(item) });
  const { hoverProps, isHovered } = useHover({});
  const { pictureUrl, onPictureError } = useFilePicture(item);
  const label = typeLabel ?? t(attachmentTypeLabel(item) as KitMessageKey);
  const size = formatFileSize(item.size, locale);
  const accessibleName = `${item.name}, ${label}, ${size}`;
  const classes = cn(fileFrame, chipSurface.ring, "shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring", pictureUrl
    ? "h-(--size-step-30) max-w-(--size-step-40) overflow-hidden"
    : ["max-w-(--size-step-64) shrink", filePadding], className);
  const content = pictureUrl
    ? <img data-slot="attachment-thumbnail" src={pictureUrl} alt={item.name} title={item.name} onError={onPictureError} className="h-full w-full max-w-(--size-step-40) object-cover" />
    : <><FileTile item={item} /><FileText name={item.name} shortName={middleName(item.name)}>{label} · {size}</FileText></>;
  if (onOpen) return <button ref={ref as Ref<HTMLButtonElement>} type="button" {...mergeProps(props, pressProps, hoverProps)} aria-label={openLabel ?? t("Open {name}", { name: item.name })} data-slot="attachment-card" data-hovered={isHovered || undefined} data-pressed={isPressed || undefined} className={cn(classes, "cursor-pointer data-[hovered]:bg-secondary data-[pressed]:bg-secondary-hover")}>{content}</button>;
  if (item.href) return <AriaLink ref={ref as Ref<HTMLAnchorElement>} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={accessibleName} data-slot="attachment-card" className={classes} {...props}>{content}</AriaLink>;
  return <span ref={ref as Ref<HTMLSpanElement>} role="text" tabIndex={0} aria-label={accessibleName} data-slot="attachment-card" className={classes} {...props}>{content}</span>;
}

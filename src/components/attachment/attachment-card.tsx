"use client";

import { useKitMessages } from "../../providers/kit-messages";
import type { KitMessageKey } from "../../lib/messages";
import { useState, type HTMLAttributes, type Ref } from "react";
import { mergeProps, useHover, useLocale, usePress } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { cn } from "../../lib/cn";
import { attachmentIcon, formatFileSize } from "./attachment-utils";
import type { AttachmentItem } from "./attachment-chip";

export interface AttachmentCardProps extends Omit<HTMLAttributes<Element>, "children"> {
  /** Sent file represented by this card or thumbnail. */
  item: AttachmentItem;
  /** File kind shown alongside the size. Pass a translation for non-English UIs. @default derived from the MIME type and extension */
  typeLabel?: string;
  /** Open this file in an application-owned preview. */
  onOpen?: (item: AttachmentItem) => void;
  /** Accessible action name. Pass a translation for non-English UIs. @default `Open ${item.name}` */
  openLabel?: string;
  /** `lg`: a roomier tile with a tinted square per kind of file, for reading surfaces such as EmailMessage. @default "md" */
  size?: "md" | "lg";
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
  if (mime.startsWith("image/") || /^(png|jpe?g|gif|webp|svg|avif|heic)$/.test(extension)) return "Image";
  if (mime.startsWith("text/") || /^(txt|rtf)$/.test(extension)) return "Text";
  return "File";
}

/** Category tones: they say what kind of file it is, never a state. */
const KIND_TILE: Record<string, string> = {
  PDF: "bg-badge-category-3 text-category-3",
  Excel: "bg-badge-category-2 text-category-2",
  CSV: "bg-badge-category-2 text-category-2",
  Word: "bg-badge-primary text-primary-text",
  Image: "bg-badge-category-1 text-category-1",
};

function middleName(name: string): string {
  if (name.length <= 24) return name;
  const dot = name.lastIndexOf(".");
  const extension = dot > 0 && name.length - dot <= 12 ? name.slice(dot) : "";
  const tail = extension ? name.slice(Math.max(12, dot - 3), dot) + extension : name.slice(-8);
  return `${name.slice(0, 12)}…${tail}`;
}

/** A sent file card or image thumbnail. Use below message text; draft uploads use AttachmentChip. */
export function AttachmentCard({ item, typeLabel, onOpen, openLabel, size: cardSize = "md", className, ref, ...props }: AttachmentCardProps) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const { pressProps, isPressed } = usePress({ onPress: () => onOpen?.(item) });
  const { hoverProps, isHovered } = useHover({});
  const [failedUrl, setFailedUrl] = useState<string>();
  const kind = attachmentTypeLabel(item);
  const large = cardSize === "lg";
  const label = typeLabel ?? t(kind as KitMessageKey);
  const size = formatFileSize(item.size, locale);
  const accessibleName = `${item.name}, ${label}, ${size}`;
  const Icon = attachmentIcon(item.type, item.name);
  const preview = Boolean(item.previewUrl && (item.type.toLowerCase().startsWith("image/") || /\.(png|jpe?g|gif|webp|svg|avif|heic)$/i.test(item.name)) && failedUrl !== item.previewUrl);
  const classes = cn(preview
    ? "inline-flex h-(--size-step-30) max-w-(--size-step-40) shrink-0 overflow-hidden rounded-card border border-border bg-background-raised outline-none focus-visible:ring-2 focus-visible:ring-ring"
    : cn("inline-flex max-w-(--size-step-64) min-w-0 items-center border border-border bg-background-raised text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", large ? "gap-3 rounded-dialog p-2.5 pe-4 text-body" : "gap-2 rounded-card px-2.5 py-2 text-xs"), className);
  const content = preview
    ? <img data-slot="attachment-thumbnail" src={item.previewUrl} alt={item.name} title={item.name} onError={() => setFailedUrl(item.previewUrl)} className="h-full w-full max-w-(--size-step-40) rounded-card object-cover" />
    : <><span aria-hidden className={cn("flex shrink-0 items-center justify-center rounded-control", large ? "size-(--size-step-9)" : "size-(--size-step-8)", large && KIND_TILE[kind] ? KIND_TILE[kind] : "bg-muted text-foreground-tertiary")}><Icon className={large ? "size-(--size-step-5)" : "size-(--size-step-4)"} /></span><span className="min-w-0 text-start"><span data-slot="attachment-name" title={item.name} className="block truncate font-medium">{middleName(item.name)}</span><span data-slot="attachment-detail" className="block text-2xs text-foreground-tertiary">{label} · {size}</span></span></>;
  if (onOpen) return <button ref={ref as Ref<HTMLButtonElement>} type="button" {...mergeProps(props, pressProps, hoverProps)} aria-label={openLabel ?? t("Open {name}", { name: item.name })} data-slot="attachment-card" data-hovered={isHovered || undefined} data-pressed={isPressed || undefined} className={cn(classes, "cursor-pointer data-[hovered]:bg-background-hover data-[pressed]:bg-background-active")}>{content}</button>;
  if (item.href) return <AriaLink ref={ref as Ref<HTMLAnchorElement>} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={accessibleName} data-slot="attachment-card" className={classes} {...props}>{content}</AriaLink>;
  return <span ref={ref as Ref<HTMLSpanElement>} role="text" tabIndex={0} aria-label={accessibleName} data-slot="attachment-card" className={classes} {...props}>{content}</span>;
}

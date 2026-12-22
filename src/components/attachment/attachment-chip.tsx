"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { CircleAlert, RotateCcw, X } from "lucide-react";
import { useState, type HTMLAttributes, type Ref } from "react";
import { useLocale } from "react-aria";
import { cn } from "../../lib/cn";
import { chipRemoveButton, interactiveMotion } from "../../lib/surface-styles";
import { Button } from "../button/button";
import { Link } from "../link/link";
import { Spinner } from "../spinner/spinner";
import { Tooltip } from "../tooltip/tooltip";
import { attachmentIcon, formatFileSize } from "./attachment-utils";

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
  /** Extra classes for the remove control; the shared compact chip remove button is always applied. */
  removeButtonClassName?: string;
  /** Accessible retry name. Pass a translation for non-English UIs. @default `Retry ${item.name}` */
  retryLabel?: string;
  /** Ref to the root chip. */
  ref?: Ref<HTMLSpanElement>;
}

function middleName(name: string): string {
  if (name.length <= 24) return name;
  const dot = name.lastIndexOf(".");
  const suffix = dot > 0 && name.length - dot <= 12 ? name.slice(dot) : name.slice(-8);
  return `${name.slice(0, 12)}…${suffix}`;
}

/**
 * Compact file summary for drafts and sent messages. Use it for one file in
 * an AttachmentList; use a larger file preview when the content itself matters.
 */
export function AttachmentChip({ item, onRemove, onRetry, onOpen, openLabel, removeLabel, removeButtonClassName, retryLabel, className, ref, ...props }: AttachmentChipProps) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const [failedUrl, setFailedUrl] = useState<string>();
  const status = item.status ?? "ready";
  const Icon = attachmentIcon(item.type, item.name);
  const percent = Math.max(0, Math.min(100, item.progress ?? 0));
  const name = onOpen ? <Button variant="ghost" size="xs" aria-label={openLabel ?? t("Open {name}", { name: item.name })} onPress={() => onOpen(item)} className={cn("min-w-0 truncate px-0 text-foreground", interactiveMotion, "hover:bg-background-hover pressed:bg-background-active")}>{middleName(item.name)}</Button> : item.href ? <Link href={item.href} variant="subtle" aria-label={item.name} className={cn("min-w-0 truncate text-foreground", interactiveMotion)}>{middleName(item.name)}</Link> : <span className="min-w-0 truncate text-foreground">{middleName(item.name)}</span>;
  const thumbnail = item.previewUrl && (item.type.toLowerCase().startsWith("image/") || /\.(png|jpe?g|gif|webp|svg|avif|heic)$/i.test(item.name)) && failedUrl !== item.previewUrl;
  return <span ref={ref} data-slot="attachment-chip" data-status={status} aria-description={[item.type, status === "error" ? item.error : undefined].filter(Boolean).join("; ") || undefined} className={cn("inline-flex min-w-0 items-center gap-2 rounded-control border border-border bg-background-raised px-2 py-1 text-xs", status === "error" && "border-destructive", className)} {...props}>
    {status === "uploading" ? <Spinner size="sm" label="" /> : status === "error" ? <Tooltip content={item.error}><span className="inline-flex shrink-0" aria-label={item.error}><CircleAlert aria-hidden className="size-(--size-step-4) text-destructive" /></span></Tooltip> : thumbnail ? <img src={item.previewUrl} alt={item.name} onError={() => setFailedUrl(item.previewUrl)} className="size-(--size-step-6) shrink-0 rounded-control object-cover" /> : <Icon aria-hidden className="size-(--size-step-4) text-foreground-tertiary" />}
    <Tooltip content={item.name}><span data-slot="attachment-name" title={item.name} className="min-w-0 max-w-(--popover-width-xs) truncate" aria-label={item.href || onOpen ? undefined : item.name} aria-description={item.type || undefined}>{name}</span></Tooltip>
    <span className="shrink-0 text-foreground-tertiary tabular-nums">{formatFileSize(item.size, locale)}</span>
    {status === "uploading" ? <span role="progressbar" aria-label={item.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="text-foreground-tertiary tabular-nums">{new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(percent)}%</span> : null}
    {status === "error" && onRetry ? <Button variant="ghost" size="icon-sm" aria-label={retryLabel ?? t("Retry {name}", { name: item.name })} aria-description={item.error} onPress={onRetry} className={interactiveMotion}><RotateCcw aria-hidden /></Button> : null}
    {onRemove ? <button type="button" data-slot="attachment-remove" aria-label={removeLabel ?? t("Remove {name}", { name: item.name })} onClick={onRemove} className={cn(chipRemoveButton, removeButtonClassName)}><X aria-hidden /></button> : null}
  </span>;
}

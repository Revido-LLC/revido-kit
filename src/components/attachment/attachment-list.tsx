"use client";

import { useKitMessages } from "../../providers/kit-messages";
import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";
import { chipRemoveButton } from "../../lib/surface-styles";
import { AttachmentCard } from "./attachment-card";
import { AttachmentChip, type AttachmentItem } from "./attachment-chip";

export interface AttachmentListProps extends HTMLAttributes<HTMLDivElement> {
  /** Files in display order. An empty list renders nothing. */
  items: readonly AttachmentItem[];
  /** Remove a draft file by ID. Omit for read-only messages. */
  onRemove?: (id: string) => void;
  /** Retry a failed upload by ID. */
  onRetry?: (id: string) => void;
  /** Open any item in an application-owned preview. */
  onOpen?: (item: AttachmentItem) => void;
  /** Accessible open name for each item. Pass a translation for non-English UIs. @default (item) => `Open ${item.name}` */
  openLabel?: (item: AttachmentItem) => string;
  /** Sent messages use cards; composer drafts keep compact chips. @default "chip" */
  variant?: "chip" | "card";
  /** Card size. @default "md" */
  size?: "md" | "lg";
  /** Maximum visible cards before the count chip. Chip lists show all items. */
  maxVisible?: number;
  /** Accessible list name. Pass a translation for non-English UIs. @default "Attachments" */
  "aria-label"?: string;
  /** Remaining-count chip. Pass a translation for non-English UIs. @default (count) => `+${count} more` */
  moreLabel?: (count: number) => string;
  /** File kind for cards. Pass a translation for non-English UIs. @default derived from the MIME type and extension */
  typeLabel?: (item: AttachmentItem) => string;
  /** Ref to the wrapping row. */
  ref?: Ref<HTMLDivElement>;
}

/** A wrapping row of draft chips or sent file cards. Use chips beneath a composer and cards below message text. */
export function AttachmentList({ items, onRemove, onRetry, onOpen, openLabel, variant = "chip", size, maxVisible, moreLabel: moreLabelOverride, typeLabel, "aria-label": labelOverride, className, ref, ...props }: AttachmentListProps) {
  const t = useKitMessages();
  const label = labelOverride ?? t("Attachments");
  const moreLabel = moreLabelOverride ?? ((count: number) => t("+{count} more", { count }));
  if (!items.length) return null;
  const shown = variant === "card" && maxVisible !== undefined ? items.slice(0, Math.max(0, maxVisible)) : items;
  const hidden = items.length - shown.length;
  return <div ref={ref} role="group" aria-label={label} data-slot="attachment-list" className={cn("flex flex-wrap gap-2", className)} {...props}>
    {shown.map((item) => variant === "card" ? <AttachmentCard key={item.id} item={item} size={size} typeLabel={typeLabel?.(item)} onOpen={onOpen} openLabel={openLabel?.(item)} /> : <AttachmentChip key={item.id} item={item} onOpen={onOpen} openLabel={openLabel?.(item)} onRemove={onRemove ? () => onRemove(item.id) : undefined} removeButtonClassName={chipRemoveButton} onRetry={onRetry ? () => onRetry(item.id) : undefined} />)}
    {hidden > 0 ? <span data-slot="attachment-more" className="inline-flex items-center rounded-card border border-border bg-background-raised px-2.5 py-2 text-xs text-foreground-tertiary">{moreLabel(hidden)}</span> : null}
  </div>;
}

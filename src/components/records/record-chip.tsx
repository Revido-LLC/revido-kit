"use client";

import type { MouseEvent, ReactNode } from "react";
import { isSafeHref } from "../../lib/safe-href";
import { HoverCard } from "../hover-card/hover-card";
import { RecordTypeIcon } from "./record-type-icon";
import { recordChipClassName } from "./record-chip-style";
import type { RecordType } from "./types";

export type RecordChipType = RecordType;
export interface RecordChipProps {
  /** One of the 11 supported record types. */
  type: RecordChipType;
  /** Resolved display label, or the saved label while loading. Omit the mention prefix. */
  label: string;
  /** Readable record ID, such as `ENG-123`. */
  displayId?: string;
  /** Where the chip links to. */
  href?: string;
  /** Called on a press, instead of following `href`. */
  onOpen?: (event: { type: RecordChipType }) => void;
  /** Shows the loading state. */
  loading?: boolean;
  /** Record preview shown on hover or focus. */
  preview?: ReactNode;
  /** Picture of the person or company. */
  avatarUrl?: string;
}

/** Read-only inline record reference for message and document prose. */
export function RecordChip({ type, label, displayId, href, onOpen, loading = false, preview, avatarUrl }: RecordChipProps) {
  const safeHref = isSafeHref(href) ? href : undefined;
  const visibleId = type === "person" || type === "meeting" || type === "doc" ? undefined : displayId;
  const name = [visibleId, label, type].filter(Boolean).join(", ");
  const classes = recordChipClassName;
  const content = <><span className="flex shrink-0 items-center justify-center"><RecordTypeIcon type={type} label={label} avatarUrl={avatarUrl} /></span>{visibleId ? <span className="shrink-0 text-2xs font-medium text-foreground-tertiary tabular-nums">{visibleId}</span> : null}<span data-slot="record-chip-label" data-loading={loading || undefined} className="min-w-0 max-w-(--size-step-48) truncate text-xs font-medium text-foreground data-[loading]:animate-pulse data-[loading]:opacity-60 motion-reduce:animate-none">{label}</span></>;
  const handleClick = (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (onOpen) { event.preventDefault(); onOpen({ type }); }
  };
  const trigger = safeHref
    ? <a href={safeHref} aria-label={name} data-slot="record-chip" data-type={type} className={classes} onClick={handleClick}>{content}</a>
    : onOpen || preview ? <button type="button" aria-label={name} data-slot="record-chip" data-type={type} className={classes} onClick={onOpen ? handleClick : undefined}>{content}</button>
    : <span data-slot="record-chip" data-type={type} className={classes}>{content}<span className="sr-only">, {type}</span></span>;
  return preview ? <HoverCard trigger={trigger} mention triggerOpensDialog={false} loaded={!loading} delay={400}>{preview}</HoverCard> : trigger;
}

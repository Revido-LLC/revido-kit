"use client";
import type { ComponentProps, ReactNode } from "react";
import { Button } from "../button/button";
import { cn } from "../../lib/cn";

export interface MessagePreviewProps extends ComponentProps<"article"> {
  heading?: ReactNode;
  text: string;
  /** Never clamped: prices, citations, or other content the person must see before acting. */
  supporting?: ReactNode;
  details?: ReactNode;
  actions?: ReactNode;
  notice?: ReactNode;
  tone?: "primary" | "success" | "neutral";
  density?: "compact" | "comfortable";
  onOpen?: () => void;
  openLabel?: string;
  isDisabled?: boolean;
}
/** Prepared message presentation. Consumers own provenance, pricing, drafts and every action. */
export function MessagePreview({ heading, text, supporting, details, actions, notice, tone = "primary", density = "comfortable", onOpen, openLabel, isDisabled, className, ...props }: MessagePreviewProps) {
  const compact = density === "compact";
  const body = <><span data-slot="message-preview-text" className={cn("block min-w-0 whitespace-pre-wrap wrap-anywhere", compact && "line-clamp-3")}>{text}</span>{supporting ? <span data-slot="message-preview-supporting" className="block border-t border-border pt-2 tabular-nums whitespace-pre-wrap">{supporting}</span> : null}</>;
  return <article {...props} data-slot="message-preview" data-density={density} data-tone={tone}
    className={cn("flex min-w-0 flex-col gap-2 rounded-dialog text-body text-foreground", compact ? "p-3" : "p-4", tone === "success" ? "bg-success-subtle" : tone === "neutral" ? "bg-background-raised" : "bg-primary-subtle", className)}>
    {heading ? <div data-slot="message-preview-heading" className="flex flex-wrap items-center gap-2 text-xs text-foreground-secondary">{heading}</div> : null}
    {onOpen ? <Button variant="ghost" disabled={isDisabled} aria-label={openLabel} onPress={onOpen} data-slot="message-preview-open" className="flex h-auto min-w-0 w-full flex-col gap-2 px-0 py-0 font-normal cursor-text rounded-control text-start leading-relaxed outline-none hover:bg-background-hover focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed">{body}</Button>
      : <div data-slot="message-preview-body" className="flex min-w-0 flex-col gap-2 leading-relaxed">{body}</div>}
    {details}
    {notice || actions ? <div data-slot="message-preview-footer" className="flex flex-wrap items-center justify-end gap-2">{notice ? <div className="min-w-0 flex-1 text-xs text-foreground-secondary">{notice}</div> : null}{actions}</div> : null}
  </article>;
}

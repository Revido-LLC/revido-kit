"use client";
import type { ComponentProps, ReactNode } from "react";
import { Button } from "../button/button";
import { cn } from "../../lib/cn";
import { interactiveMotion } from "../../lib/surface-styles";

export interface MessagePreviewProps extends ComponentProps<"article"> {
  /** Heading shown by message preview; provide it when the preview needs a named section. */
  heading?: ReactNode;
  /** Text rendered by message preview; provide it when showing the message or preview content. */
  text: string;
  /** Never clamped: prices, citations, or other content the person must see before acting. */
  supporting?: ReactNode;
  /** Secondary details displayed by message preview; provide them when the main text needs more context. */
  details?: ReactNode;
  /** Action controls shown by message preview; provide them when the preview offers available operations. */
  actions?: ReactNode;
  /** Notice content shown by message preview; provide it when the message has a contextual warning. */
  notice?: ReactNode;
  /** Semantic colour treatment for the message preview; choose it to convey status or action intent. */
  tone?: "primary" | "success" | "neutral";
  /** Row spacing for the message preview; use compact in dense lists and default or comfortable where space allows. */
  density?: "compact" | "comfortable";
  /** Handle open from the message preview; provide it when the application needs to respond to that interaction. */
  onOpen?: () => void;
  /** Text for the open control in the message preview; customize it for the surrounding action. */
  openLabel?: string;
  /** Disable interaction with the message preview; use it when the action is unavailable. */
  isDisabled?: boolean;
}
/** Prepared message presentation. Consumers own provenance, pricing, drafts and every action. */
export function MessagePreview({ heading, text, supporting, details, actions, notice, tone = "primary", density = "comfortable", onOpen, openLabel, isDisabled, className, ...props }: MessagePreviewProps) {
  const compact = density === "compact";
  const body = <><span data-slot="message-preview-text" className={cn("block min-w-0 whitespace-pre-wrap wrap-anywhere", compact && "line-clamp-3")}>{text}</span>{supporting ? <span data-slot="message-preview-supporting" className="block border-t border-border pt-2 tabular-nums whitespace-pre-wrap">{supporting}</span> : null}</>;
  return <article {...props} data-slot="message-preview" data-density={density} data-tone={tone}
    className={cn("flex min-w-0 flex-col gap-2 rounded-dialog text-body text-foreground", compact ? "p-3" : "p-4", tone === "success" ? "bg-success-subtle" : tone === "neutral" ? "bg-background-raised" : "bg-primary-subtle", className)}>
    {heading ? <div data-slot="message-preview-heading" className="flex flex-wrap items-center gap-2 text-xs text-foreground-secondary">{heading}</div> : null}
    {onOpen ? <Button variant="ghost" disabled={isDisabled} aria-label={openLabel} onPress={onOpen} data-slot="message-preview-open" className={cn("flex h-auto min-w-0 w-full flex-col gap-2 px-0 py-0 font-normal cursor-text rounded-control text-start leading-relaxed outline-none", interactiveMotion, "hover:bg-background-hover active:bg-background-active focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed")}>{body}</Button>
      : <div data-slot="message-preview-body" className="flex min-w-0 flex-col gap-2 leading-relaxed">{body}</div>}
    {details}
    {notice || actions ? <div data-slot="message-preview-footer" className="flex flex-wrap items-center justify-end gap-2">{notice ? <div className="min-w-0 flex-1 text-xs text-foreground-secondary">{notice}</div> : null}{actions}</div> : null}
  </article>;
}

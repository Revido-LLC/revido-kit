"use client";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";

export interface ChatDraftProps {
  tone: "primary" | "success" | "neutral";
  /** Names the draft; `label` follows it. */
  heading?: ReactNode;
  label?: ReactNode;
  onOpen?: () => void;
  openLabel?: string;
  isDisabled?: boolean;
  isCompact?: boolean;
  isHighlighted?: boolean;
  /** Prefix of the data-slot names. */
  slot?: string;
  /** Media above the text and details below it, outside the button. */
  before?: ReactNode;
  after?: ReactNode;
  /** Beside the actions, on the start side. */
  notice?: ReactNode;
  /** Actions below the bubble, at its end. */
  footer?: ReactNode;
  children?: ReactNode;
}

/** The one look of a message that is prepared and not sent, shared by ChatBubble status="draft" and MessagePreview. */
export function ChatDraft({ tone, heading, label, onOpen, openLabel, isDisabled, isCompact, isHighlighted, slot = "chat-draft", before, after, notice, footer, children }: ChatDraftProps) {
  const body = <span className={cn("flex min-w-0 flex-col gap-2 wrap-anywhere", isCompact ? "text-body" : "chat-text")}>{children}</span>;
  return <>
    <div data-slot={slot === "chat-draft" ? "chat-bubble" : `${slot}-surface`} data-bubble="draft" data-tone={tone} className={cn("flex min-w-0 flex-col gap-1", isCompact ? "p-2.5" : "px-3.5 py-2.5", isHighlighted && "chat-highlight")}>
      {heading || label ? <div data-slot={`${slot}-heading`} className="flex min-w-0 flex-wrap items-center gap-x-1 text-xs wrap-anywhere text-foreground-secondary *:min-w-0">
        <span className={cn("font-semibold", tone === "success" ? "text-success" : tone === "neutral" ? "text-foreground" : "text-primary-text")}>{heading || label}</span>
        {heading && label ? <><span aria-hidden>·</span><span>{label}</span></> : null}
      </div> : null}
      {before}
      {onOpen ? <Button variant="ghost" disabled={isDisabled} aria-label={openLabel} onPress={onOpen} data-slot={`${slot}-open`} className="flex h-auto w-full min-w-0 cursor-text flex-col items-stretch whitespace-normal rounded-control p-0 text-start font-normal hover:bg-transparent pressed:bg-transparent disabled:cursor-not-allowed">{body}</Button>
        : children ? <div data-slot={`${slot}-body`} className="min-w-0">{body}</div> : null}
      {after}
    </div>
    {notice || footer ? <div data-slot={slot === "chat-draft" ? "chat-footer" : `${slot}-footer`} className="flex min-w-0 flex-wrap items-center justify-end gap-2 pt-2">{notice ? <div className="min-w-0 flex-1 text-xs text-foreground-secondary">{notice}</div> : null}{footer}</div> : null}
  </>;
}

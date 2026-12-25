"use client";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";
import { ChatDraft } from "../chat/chat-draft";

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
/**
 * A prepared message on its own, outside a conversation. It is the draft bubble of
 * ChatBubble status="draft"; use that one between other messages.
 * Consumers own provenance, pricing, drafts and every action.
 */
export function MessagePreview({ heading, text, supporting, details, actions, notice, tone = "primary", density = "comfortable", onOpen, openLabel, isDisabled, className, ...props }: MessagePreviewProps) {
  const t = useKitMessages();
  const isCompact = density === "compact";
  return <article {...props} data-slot="message-preview" data-density={density} data-tone={tone} className={cn("flex min-w-0 flex-col text-foreground", className)}>
    <ChatDraft slot="message-preview" tone={tone} heading={heading} label={heading ? undefined : t("Not sent")} onOpen={onOpen} openLabel={openLabel} isDisabled={isDisabled} isCompact={isCompact} after={details} notice={notice} footer={actions}>
      {text ? <span data-slot="message-preview-text" className={cn("block min-w-0 whitespace-pre-wrap wrap-anywhere", isCompact && "line-clamp-3")}>{text}</span> : null}
      {supporting ? <span data-slot="message-preview-supporting" className="block border-t border-border pt-2 tabular-nums whitespace-pre-wrap">{supporting}</span> : null}
    </ChatDraft>
  </article>;
}

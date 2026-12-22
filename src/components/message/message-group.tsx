"use client";

import { Children, isValidElement, useEffect, useRef, useState, type HTMLAttributes, type PointerEvent as ReactPointerEvent, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
import { cachedDateTimeFormat } from "../../lib/intl-formatters";
import { useLocale } from "react-aria";
import { useKitMessages } from "../../providers/kit-messages";
import { ChatSystemNotice } from "../chat/chat";
import { Message, MessageCopyButton, type MessageProps } from "./message";

export interface ConversationTurnMessage {
  id: string;
  from: "user" | "assistant";
  /** Stable model ID, compared between assistant messages. */
  model?: string;
  /** Inherited content, such as Slack, never groups with a live message. */
  inherited?: boolean;
}

export interface ConversationTurnGroup<T extends ConversationTurnMessage = ConversationTurnMessage> {
  items: T[];
  /** The model that begins this group differs from the previous assistant message. */
  modelChanged: boolean;
}

/** Split an ordered transcript at user messages, model changes and inherited/live boundaries. */
export function groupConversationTurns<T extends ConversationTurnMessage>(messages: readonly T[]): ConversationTurnGroup<T>[] {
  const groups: ConversationTurnGroup<T>[] = [];
  let previousAssistantModel: string | undefined;
  for (const item of messages) {
    const previous = groups.at(-1)?.items.at(-1);
    const modelChanged = item.from === "assistant" && previousAssistantModel !== undefined && item.model !== previousAssistantModel;
    if (item.from === "assistant") previousAssistantModel = item.model;
    if (!previous || item.from === "user" || previous.from !== item.from || modelChanged || Boolean(previous.inherited) !== Boolean(item.inherited)) {
      groups.push({ items: [item], modelChanged });
    } else {
      groups.at(-1)!.items.push(item);
    }
  }
  return groups;
}

export interface MessageGroupProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** Content rendered inside the message group; provide it when composing its body or slots. */
  children: ReactNode;
  /** Markdown for the whole group, in reading order; record labels are resolved by the application. */
  copyText?: string | (() => string);
  /** Text of each message in reading order, already resolved to the application's record labels. Cards and work steps can be omitted. */
  copyTexts?: readonly (string | (() => string))[];
  /** Use "Copy" for a single-message group. @default "Copy answer" */
  copyLabel?: string;
  /** Short model name for this group. Each child Message keeps its own model in its actions. */
  model?: string;
  /** Notice before this group, only when the model changed from the preceding assistant message. */
  modelNotice?: ReactNode;
  /** Time of the completed group, normally its final message. */
  sentAt?: string;
  /** Current time for deterministic relative display. @default new Date() */
  now?: Date;
  /** IANA time zone for the displayed time. */
  timeZone?: string;
  /** Kept for compatibility with existing group layouts. @default "shown" */
  identity?: "shown" | "hidden" | "inline";
}

/**
 * One assistant answer group with a whole-turn Copy action and model label.
 * Use it around consecutive Rev messages from one model; start a new group
 * after a user turn or model notice. Do not wrap a user message in it.
 */
export function MessageGroup({ children, copyText, copyTexts, copyLabel, model, modelNotice, sentAt, now = new Date(), timeZone, identity = "shown", className, ref, ...props }: MessageGroupProps) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const groupRef = useRef<HTMLDivElement>(null);
  const [touchOpen, setTouchOpen] = useState(false);
  const touchStart = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  useEffect(() => {
    if (!touchOpen) return;
    const closeOutside = (event: PointerEvent) => { if (!groupRef.current?.contains(event.target as Node)) setTouchOpen(false); };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [touchOpen]);
  const date = sentAt ? new Date(sentAt) : null;
  const validDate = date !== null && Number.isFinite(date.getTime());
  const day = cachedDateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  const sameDay = validDate && day.format(date) === day.format(now);
  const shownTime = validDate ? cachedDateTimeFormat(locale, sameDay ? { timeZone, timeStyle: "short" } : { timeZone, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date) : null;
  const groupCopy = copyText ?? (copyTexts ? () => copyTexts.map((part) => typeof part === "function" ? part() : part).filter(Boolean).join("\n\n") : undefined);
  const streaming = Children.toArray(children).some((child) => isValidElement<MessageProps>(child) && child.type === Message && child.props.status === "streaming");
  const setRef = (node: HTMLDivElement | null) => {
    groupRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    props.onPointerDown?.(event);
    touchStart.current = null;
    if (!streaming && event.pointerType === "touch" && event.target instanceof Element && !event.target.closest("button,a,input,textarea,select,[contenteditable],[role=button],[data-slot=message-group-meta]")) touchStart.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    props.onPointerUp?.(event);
    const start = touchStart.current;
    touchStart.current = null;
    if (start && event.pointerId === start.pointerId && Math.hypot(event.clientX - start.x, event.clientY - start.y) <= 10) setTouchOpen((open) => !open);
  };
  return <div ref={setRef} data-slot="message-group" className={cn("group/message-group relative flex min-w-0 flex-col gap-9", className)} {...props} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={(event) => { props.onPointerCancel?.(event); touchStart.current = null; }}>
    {modelNotice ? <ChatSystemNotice>{modelNotice}</ChatSystemNotice> : null}
    {children}
    {!streaming && (groupCopy != null || model || shownTime) ? <div data-slot="message-group-meta" data-floating="true" data-touch-open={touchOpen || undefined} role="group" aria-label={t("Answer actions")} className={cn(
    // position-exception: answer actions float below their message
    "pointer-events-none absolute start-0 bottom-0 z-raised flex min-h-(--size-step-7) max-w-full translate-y-[calc(100%+0.25rem)] items-center gap-2 rounded-control border border-border-subtle bg-popover px-1 text-xs text-foreground-tertiary shadow-popover opacity-0 transition-opacity duration-(--duration-fast) pointer-fine:group-hover/message-group:pointer-events-auto pointer-fine:group-hover/message-group:opacity-100 group-focus-within/message-group:pointer-events-auto group-focus-within/message-group:opacity-100 motion-reduce:transition-none",
    // position-exception: with the avatar column shown (md+), the toolbar's time sits on the text gutter
    // (the 28px mark + the 12px gap), less the toolbar's own inline padding and border.
    identity === "shown" && "md:start-[calc(var(--size-step-7)+var(--spacing)*3-var(--spacing)-1px)]",
    touchOpen && "pointer-coarse:pointer-events-auto pointer-coarse:opacity-100")}>
      {shownTime ? <time dateTime={sentAt}>{shownTime}</time> : null}
      {groupCopy != null ? <MessageCopyButton text={groupCopy} label={copyLabel ?? t("Copy answer")} /> : null}
      {model ? <span>{model}</span> : null}
    </div> : null}
  </div>;
}

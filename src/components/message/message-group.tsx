"use client";

import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import { cachedDateTimeFormat } from "../../lib/intl-formatters";
import { useLocale } from "react-aria";
import { useKitMessages } from "../../providers/kit-messages";
import { ChatSystemNotice } from "../chat/chat";
import { MessageCopyButton } from "./message";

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
  /** Match the child messages' leading identity gutter. @default "shown" */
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
  const date = sentAt ? new Date(sentAt) : null;
  const validDate = date !== null && Number.isFinite(date.getTime());
  const day = cachedDateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  const sameDay = validDate && day.format(date) === day.format(now);
  const shownTime = validDate ? cachedDateTimeFormat(locale, sameDay ? { timeZone, timeStyle: "short" } : { timeZone, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date) : null;
  const groupCopy = copyText ?? (copyTexts ? () => copyTexts.map((part) => typeof part === "function" ? part() : part).filter(Boolean).join("\n\n") : undefined);
  return <div ref={ref} data-slot="message-group" className={cn("flex min-w-0 flex-col gap-3", className)} {...props}>
    {modelNotice ? <ChatSystemNotice>{modelNotice}</ChatSystemNotice> : null}
    {children}
    {groupCopy != null || model || shownTime ? <div data-slot="message-group-meta" className={cn("flex items-center gap-2 text-xs text-foreground-tertiary pointer-coarse:min-h-11", identity === "shown" && "pl-10")}>
      {shownTime ? <time dateTime={sentAt}>{shownTime}</time> : null}
      {groupCopy != null ? <MessageCopyButton text={groupCopy} label={copyLabel ?? t("Copy answer")} /> : null}
      {model ? <span>{model}</span> : null}
    </div> : null}
  </div>;
}

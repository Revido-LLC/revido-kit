"use client";

import { Check, CheckCheck, Clock3, FileText, ImageOff, RotateCcw } from "lucide-react";
import { useContext, useLayoutEffect, useRef, useState, type ComponentProps, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { mergeProps, useHover, useObjectRef } from "react-aria";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { Link } from "../link/link";
import { ChatBubbleContext, ChatVariantContext } from "./chat-context";
import { Tooltip } from "../tooltip/tooltip";

/** Transport delivery state. Read uses the accent plus double ticks; colour never carries the state alone. */
export type ChatDeliveryStatus = "sending" | "sent" | "delivered" | "read" | "failed";
/** Bubbles share compact adjoining corners without tails, in either writing direction. */
export type ChatBubblePosition = "single" | "first" | "middle" | "last";
/** A reply snapshot; retain its message identity even when the target is outside the loaded history. */
export interface ChatQuote { messageId: string; sender: string; text: string }
/** An emoji count, optionally interactive and selected by the current reader. */
export interface ChatReaction { emoji: string; count: number; selected?: boolean; onPress?: () => void }

function ReactionSpace({ children }: { children: ReactNode }) {
  const rowRef = useRef<HTMLDivElement>(null);
  // One row is 24px high and overlaps the bubble by 8px. A measured padding
  // region also reserves the correct space when narrow bubbles wrap chips.
  const [reserve, setReserve] = useState(16);
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const measure = () => {
      const height = row.getBoundingClientRect().height;
      if (height > 0) setReserve(Math.max(0, height - 8));
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(row);
    window.addEventListener("resize", measure);
    return () => { observer?.disconnect(); window.removeEventListener("resize", measure); };
  }, []);
  return <div data-slot="chat-reaction-space" className="relative w-full" style={{ paddingBottom: reserve }}>
    <div ref={rowRef} data-slot="chat-reactions" className={
      // position-exception: message actions and metadata float over a bubble
      "absolute inset-x-0 -top-2 z-raised flex max-w-full flex-wrap items-center gap-1 ps-2"
    }>{children}</div>
  </div>;
}
/** Images open through app bindings; documents never guess a download URL. Audio/video are consumer-owned player slots. */
export type ChatAttachment =
  | { id: string; kind: "image"; src: string; alt: string; onOpen?: () => void }
  | { id: string; kind: "document"; name: string; size?: string; onOpen?: () => void }
  | { id: string; kind: "audio" | "video"; label: string; children?: ReactNode; unavailable?: boolean }
  | { id: string; kind: "unavailable"; label?: string };

export interface ChatBubbleProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  ref?: Ref<HTMLElement>;
  /** Stable identity shared with ChatThread.messageIds and quoted replies. */
  messageId: string;
  /** Sender name shown by chat bubble; provide it when a message needs attribution. */
  sender: string;
  /** Time formatted by the consumer in the thread locale/timezone, e.g. 17:57. */
  time: string;
  /** Machine-readable ISO timestamp for the time element. */
  dateTime?: string;
  /** Incoming or outgoing alignment for chat bubble; set it from the message author. */
  direction: "in" | "out";
  /** Grouping position of chat bubble; set it for the first, middle or last bubble in a sender run. */
  position?: ChatBubblePosition;
  /** Plain text: preserves line breaks and safely linkifies HTTP(S) URLs. */
  text?: string;
  /** Rich body, e.g. EditorReadOnly. Supply text or aria-label as its accessible summary. */
  children?: ReactNode;
  /** Rich body composition hook; plain text has no paragraph margins or minimum height. */
  bodyClassName?: string;
  /** Semantic outgoing tone, independent of transport. Incoming bubbles stay neutral. */
  tone?: "primary" | "success" | "neutral";
  /** One inset accent for the currently relevant message; never adds a second border. */
  accent?: boolean;
  /** Content above the body of chat bubble; provide it when the message needs a heading or context. */
  header?: ReactNode;
  /** Content below the body of chat bubble; provide it for timestamps or actions. */
  footer?: ReactNode;
  /** Media attachment type shown by chat bubble; provide it when the message includes an attachment. */
  media?: ReactNode;
  /** Consumer clears this after a quoted-message jump to replay the flash. */
  highlighted?: boolean;
  /** Visual selection state; consumers own multi-select behavior. */
  selected?: boolean;
  /** Fallback callback for reaction chips without their own onPress. */
  onReactionClick?: (reaction: ChatReaction) => void;
  /** Current status shown by chat bubble; provide it when users need to see the item lifecycle. */
  status?: ChatDeliveryStatus;
  /** Mark chat bubble as edited; enable it after a message revision. */
  edited?: boolean;
  /** Handle retry from the chat bubble; provide it when the application needs to respond to that interaction. */
  onRetry?: () => void;
  /** Quoted message preview in chat bubble; provide it when the message replies to another item. */
  quote?: ChatQuote;
  /** Handle quote Click from the chat bubble; provide it when the application needs to respond to that interaction. */
  onQuoteClick?: (messageId: string) => void;
  /** Reaction data shown by chat bubble; provide it when users have reacted to the message. */
  reactions?: readonly ChatReaction[];
  /** At most four images per bubble; documents and player slots follow the grid. */
  attachments?: readonly ChatAttachment[];
  /** Show the deleted-message treatment in chat bubble; enable it when content has been removed. */
  deleted?: boolean;
  /** Fallback content for an unsupported message in chat bubble; provide it when the message format cannot be rendered. */
  unsupported?: boolean;
  /** Reply/react/copy/menu controls. Positioned outside the bubble, never changes layout; name icon-only controls. */
  actions?: ReactNode;
}

function PlainText({ text }: { text: string }) {
  return <span className="whitespace-pre-wrap wrap-anywhere">{text.split(/(https?:\/\/[^\s<>]+)/gi).map((part, index) => {
    if (!/^https?:\/\//i.test(part)) return part;
    const url = part.replace(/[.,!?;:]+$/, "").replace(/\)+$/, (suffix) => {
      const opens = (part.match(/\(/g) ?? []).length;
      const closes = (part.match(/\)/g) ?? []).length;
      return suffix.slice(0, Math.max(0, suffix.length - Math.max(0, closes - opens)));
    });
    return <span key={index}><Link href={url}>{url}</Link>{part.slice(url.length)}</span>;
  })}</span>;
}

function Unavailable({ label }: { label?: string }) {
  const t = useKitMessages();
  return <span data-slot="chat-media-unavailable" className="flex items-center gap-2 rounded-control bg-background-active p-3 text-xs text-foreground-secondary"><Icon as={ImageOff} />{label ? <span>{label} · {t("Media unavailable")}</span> : t("Media unavailable")}</span>;
}
function ChatImage({ attachment }: { attachment: Extract<ChatAttachment, { kind: "image" }> }) {
  const t = useKitMessages();
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!attachment.src || failedSrc === attachment.src) return <Unavailable />;
  const image = <img src={attachment.src} alt={attachment.alt} loading="lazy" onError={() => setFailedSrc(attachment.src)} className="aspect-square size-full object-cover" />;
  return attachment.onOpen ? <Button variant="ghost" aria-label={t("Open {name}", { name: attachment.alt })} onPress={attachment.onOpen} className="h-auto min-w-0 overflow-hidden rounded-control p-0">{image}</Button> : <span className="block min-w-0 overflow-hidden rounded-control">{image}</span>;
}
function Attachments({ attachments }: { attachments: readonly ChatAttachment[] }) {
  const t = useKitMessages();
  const images = attachments.filter((a): a is Extract<ChatAttachment, { kind: "image" }> => a.kind === "image").slice(0, 4);
  return <div data-slot="chat-attachments" aria-label={t("Message attachments")} className="min-w-0 flex flex-col gap-1.5">
    {images.length ? <div data-slot="chat-image-grid" className={cn("grid gap-1", images.length === 1 ? "grid-cols-1" : "grid-cols-2")}>{images.map((a) => <ChatImage key={a.id} attachment={a} />)}</div> : null}
    {attachments.filter((a) => a.kind !== "image").map((a) => {
      if (a.kind === "unavailable" || ((a.kind === "audio" || a.kind === "video") && (a.unavailable || !a.children))) return <Unavailable key={a.id} label={a.label} />;
      if (a.kind === "document") {
        const content = <><Icon as={FileText} size="lg" /><span className="min-w-0 text-start"><span className="block truncate font-medium">{a.name}</span>{a.size ? <span className="block text-2xs text-foreground-secondary">{a.size}</span> : null}</span></>;
        return a.onOpen ? <Button key={a.id} variant="ghost" onPress={a.onOpen} aria-label={t("Open {name}", { name: a.name })} className="h-auto w-full justify-start overflow-hidden rounded-control bg-background/50 px-2.5 py-2">{content}</Button> : <div key={a.id} className="flex min-w-0 items-center gap-2 rounded-control bg-background/50 px-2.5 py-2">{content}</div>;
      }
      if (a.kind === "audio" || a.kind === "video") return <div key={a.id} data-slot={`chat-${a.kind}`} role="group" aria-label={a.label} className="min-w-0 overflow-hidden rounded-control">{a.children}</div>;
      return null;
    })}
  </div>;
}

/**
 * One accessible chat article with grouped corners, media, reply and delivery metadata.
 * Use in ChatMessageGroup/ChatThread; rich documents use a children slot, not a second editor engine.
 * Deleted/unsupported states suppress original content, attachments, quotes, reactions and actions.
 */
export function ChatBubble({ messageId, sender, time, dateTime, direction, position = "single", text = "", children, status, edited, onRetry, quote, onQuoteClick, reactions = [], attachments = [], deleted, unsupported, actions, bodyClassName, tone = "primary", accent = false, header, footer, media, highlighted, selected, onReactionClick, className, ref, "aria-label": label, ...props }: ChatBubbleProps) {
  const t = useKitMessages();
  const { hoverProps, isHovered } = useHover({});
  const articleRef = useObjectRef(ref);
  const placeholder = deleted ? t("This message was deleted") : unsupported ? t("Unsupported message") : undefined;
  const summary = placeholder ?? (text || attachments.map((a) => a.kind === "document" ? a.name : a.kind === "image" ? a.alt : a.label ?? t("Media unavailable")).join(", "));
  const statusLabel = status ? t(status) : "";
  const articleLabel = label ?? (status ? t("{sender}, {time}: {text}, {status}", { sender, time, text: summary, status: statusLabel }) : t("{sender}, {time}: {text}", { sender, time, text: summary }));
  const visibleReactions = placeholder ? [] : reactions.filter((r) => r.count > 0);
  const inlineMeta = Boolean(placeholder) || children == null;
  const metaContents = <>{edited && !placeholder ? <span data-text={t("edited")} className="before:content-[attr(data-text)]" /> : null}<span data-text={time} className="before:content-[attr(data-text)]" />{status ? <Icon as={status === "sending" ? Clock3 : status === "sent" ? Check : status === "failed" ? RotateCcw : CheckCheck} size="sm" className="text-current" /> : null}</>;
  return <ChatBubbleContext.Provider value={articleRef}><article {...mergeProps(props, hoverProps)} ref={articleRef} data-highlighted={highlighted || undefined} data-selected={selected || undefined} data-hovered={isHovered || undefined} data-slot="chat-message" data-chat-message={messageId} data-direction={direction} data-position={position} aria-label={articleLabel} tabIndex={props.tabIndex ?? 0} className={cn("group/chat chat-message-width relative flex w-fit min-w-0 flex-col rounded-dialog text-body text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", direction === "out" ? "self-end" : "self-start", className)}>
    {actions && !placeholder ? <div data-slot="chat-actions" className={
      // position-exception: message actions and metadata float over a bubble
      "absolute -top-7 end-0 z-raised flex items-center gap-0.5 rounded-button-outer border border-border-subtle bg-background-raised p-0.5 shadow-card pointer-events-none opacity-0 group-hover/chat:pointer-events-auto group-hover/chat:opacity-100 group-focus-within/chat:pointer-events-auto group-focus-within/chat:opacity-100"
    }>{actions}</div> : null}
    <div data-slot="chat-bubble" className={cn("relative min-w-0 flex flex-col gap-1.5 rounded-bubble border px-3 py-2", selected && "ring-2 ring-primary", highlighted && "chat-highlight", direction === "out" ? tone === "success" ? "border-success/15 bg-success-subtle" : tone === "neutral" ? "border-chat-incoming-border bg-chat-incoming" : "border-chat-outgoing-border bg-chat-outgoing" : "border-chat-incoming-border bg-chat-incoming", accent && "border-s-3 border-s-primary")}>
      {!placeholder && header ? <div data-slot="chat-header" className="flex min-w-0 items-center justify-between gap-2 text-xs text-foreground-secondary">{header}</div> : null}
      {!placeholder && quote ? <div data-slot="chat-quote" className="overflow-hidden rounded-control border-s-2 border-primary bg-background/50 text-xs">
        {onQuoteClick ? <Button variant="ghost" onPress={() => onQuoteClick(quote.messageId)} aria-label={t("Reply to {sender}: {text}", { sender: quote.sender, text: quote.text })} className="block h-auto w-full min-w-0 rounded-control px-2 py-1.5 text-start font-normal"><span className="block truncate font-medium text-primary-text">{quote.sender}</span><span className="block truncate text-foreground-secondary">{quote.text}</span></Button> : <div className="px-2 py-1.5"><span className="block truncate font-medium text-primary-text">{quote.sender}</span><span className="block truncate text-foreground-secondary">{quote.text}</span></div>}
      </div> : null}
      {!placeholder && media ? <div data-slot="chat-media" className="min-w-0">{media}</div> : null}
      {!placeholder && attachments.length ? <Attachments attachments={attachments} /> : null}
      <div data-slot="chat-body" className={cn("relative min-h-0 min-w-0 wrap-anywhere", placeholder && "italic text-foreground-secondary", bodyClassName)}>
        {placeholder ?? children ?? <PlainText text={text} />}
        {inlineMeta ? <span data-slot="chat-meta-reserve" aria-hidden="true" className="invisible inline-flex ps-3 select-none items-center gap-1 whitespace-nowrap text-2xs leading-4">{metaContents}</span> : null}
        <span data-slot="chat-meta" className={cn("flex items-center gap-1 whitespace-nowrap text-2xs leading-4 text-foreground-secondary", inlineMeta ?
        // position-exception: message actions and metadata float over a bubble
        "absolute bottom-0 end-0" : "pt-1 justify-end")}>
          {edited && !placeholder ? <span>{t("edited")}</span> : null}
          <time dateTime={dateTime}>{time}</time>
          {status ? <Tooltip content={statusLabel}><span data-slot="chat-delivery" data-status={status} role="img" aria-label={statusLabel} tabIndex={0} className={cn("inline-flex rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring", status === "read" ? "text-primary-text" : status === "failed" ? "text-destructive" : "text-foreground-secondary")}><Icon as={status === "sending" ? Clock3 : status === "sent" ? Check : status === "failed" ? RotateCcw : CheckCheck} size="sm" className="text-current" /></span></Tooltip> : null}
        </span>
      </div>
      {!placeholder && footer ? <div data-slot="chat-footer" className="min-w-0 text-xs text-foreground-secondary">{footer}</div> : null}
    </div>
    {status === "failed" && onRetry && !placeholder ? <Button variant="link" size="xs" onPress={onRetry} aria-label={t("Retry sending message")} className={cn("flex w-fit gap-1 pt-1 text-xs text-destructive", direction === "out" && "self-end")}><Icon as={RotateCcw} size="xs" className="text-current" />{t("Retry")}</Button> : null}
    {visibleReactions.length ? <ReactionSpace>
      {visibleReactions.map((r) => {
        const name = t("{emoji}, {count} reactions", { emoji: r.emoji, count: r.count });
        return r.onPress || onReactionClick ? <Button key={r.emoji} variant="outline" size="xs" onPress={r.onPress ?? (() => onReactionClick?.(r))} aria-label={name} aria-pressed={r.selected ?? false} className={cn("h-(--size-step-6) gap-1 px-2 shadow-card bg-background-raised hover:bg-background-raised pressed:bg-background-raised aria-pressed:bg-background-raised hover:border-border-strong", r.selected && "border-primary text-primary-text aria-pressed:text-primary-text hover:border-primary")}><span aria-hidden>{r.emoji}</span><span>{r.count}</span></Button> : <Badge key={r.emoji} variant="outline" size="md" aria-label={name} className="gap-1 bg-background-raised shadow-card"><span aria-hidden>{r.emoji}</span><span>{r.count}</span></Badge>;
      })}
    </ReactionSpace> : null}
  </article></ChatBubbleContext.Provider>;
}

export interface ChatMessageGroupProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** Incoming or outgoing alignment for chat message group; set it from the message author. */
  direction: "in" | "out";
  /** Sender name shown by chat message group; provide it when a message needs attribution. */
  sender: string;
  /** Sender avatar URL in chat message group; provide it when a sender image is available. */
  avatarSrc?: string;
  /** Hide avatar and sender for 1:1 threads; article names remain available to assistive technology. @default true */
  showSender?: boolean;
  /** Consumer-owned attribution shown once above outgoing groups, e.g. You · via phone. */
  originLabel?: ReactNode;
}
/** Consecutive bubbles, with an incoming avatar/name or outgoing origin once. System notices sit between groups. */
export function ChatMessageGroup({ direction, sender, avatarSrc, showSender = true, originLabel, children, className, ref, ...props }: ChatMessageGroupProps) {
  const variant = useContext(ChatVariantContext);
  showSender = showSender && variant !== "direct";
  return <div {...props} ref={ref} data-slot="chat-message-group" data-direction={direction} className={cn("relative flex min-w-0 flex-col gap-1", className)}>
    {direction === "in" && showSender ? <div className="grid min-w-0 grid-cols-[2rem_minmax(0,1fr)] gap-x-2">
      <Avatar name={sender} src={avatarSrc} size="lg" aria-hidden className="row-span-2" />
      <div data-slot="chat-sender" className="ps-3 text-xs font-medium text-foreground-secondary">{sender}</div>
      <div className="flex min-w-0 flex-col gap-1">{children}</div>
    </div> : <>
      {direction === "out" && originLabel ? <div data-slot="chat-origin" className="pe-3 text-end text-2xs text-foreground-secondary">{originLabel}</div> : null}
      <div className="flex min-w-0 flex-col gap-1">{children}</div>
    </>}
  </div>;
}

/** In-flow date row with a sticky opaque pill and a transparent, nonblocking band. Pass a groupChatMessages label, not unread state. */
export function ChatDaySeparator({ children, className, ref, ...props }: ComponentProps<"div">) {
  return <div {...props} ref={ref} data-slot="chat-day-separator" className={cn("pointer-events-none sticky top-0 z-sticky flex justify-center py-1.5", className)}><Badge size="sm" className="border-border-subtle bg-background-raised px-3 text-foreground-secondary shadow-card">{children}</Badge></div>;
}
/** Unread boundary. Count is a snapshot from the consumer's read cursor, independent of scrolling. */
export function ChatUnreadDivider({ count, className, children, ref, ...props }: ComponentProps<"div"> & {
  /** Numeric total shown by chat unread divider; provide it when users need the size of the associated set. */
  count: number }) {
  const t = useKitMessages();
  const label = count === 1 ? t("1 new message") : t("{count} new messages", { count });
  return <div {...props} ref={ref} data-slot="chat-unread-divider" role="separator" aria-label={props["aria-label"] ?? label} className={cn("flex items-center gap-3 py-3 text-xs font-medium text-primary-text before:h-px before:flex-1 before:bg-primary/25 after:h-px after:flex-1 after:bg-primary/25", className)}>{children ?? label}</div>;
}
/** A quiet event between sender groups; event sentences are consumer-owned and should be localized there. */
export function ChatSystemNotice({ children, className, ref, ...props }: ComponentProps<"div">) {
  return <div {...props} ref={ref} data-slot="chat-system-notice" className={cn("px-6 py-3 text-center text-xs text-foreground-secondary", className)}>{children}</div>;
}
export interface ChatComposerShellProps extends Omit<ComponentProps<"div">, "children"> {
  /** Reply/edit preview above the composer controls. */
  top?: ReactNode;
  /** Content placed before the main label in chat composer shell; use it for an icon, avatar or other identifier. */
  leading?: ReactNode;
  /** Editor node placed in chat composer shell; provide it when composing a new message. */
  editor: ReactNode;
  /** Content placed after the main label in chat composer shell; use it for metadata or a secondary control. */
  trailing?: ReactNode;
}
/** Sticky, safe-area-aware composer layout. Owns no draft/send behavior; supply accessible attach/editor/send controls. */
export function ChatComposerShell({ top, leading, editor, trailing, className, ref, ...props }: ChatComposerShellProps) {
  return <div {...props} ref={ref} data-slot="chat-composer-shell" className={cn("chat-composer-safe-area sticky bottom-0 z-raised flex flex-col gap-2 border-t border-border-subtle bg-background-raised p-3", className)}>{top ? <div data-slot="chat-composer-top" className="min-w-0">{top}</div> : null}<div data-slot="chat-composer-row" className="flex items-end gap-2">{leading ? <div className="shrink-0">{leading}</div> : null}<div className="min-w-0 flex-1">{editor}</div>{trailing ? <div className="shrink-0">{trailing}</div> : null}</div></div>;
}

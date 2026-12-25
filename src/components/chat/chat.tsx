"use client";

import { Ban, Check, CheckCheck, CircleAlert, Clock3, FileText, ImageOff } from "lucide-react";
import { useContext, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { mergeProps, useHover, useObjectRef } from "react-aria";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { Link } from "../link/link";
import { ChatBubbleContext, ChatVariantContext } from "./chat-context";
import { ChatDraft } from "./chat-draft";
import { Tooltip } from "../tooltip/tooltip";

/** Transport delivery state. Read ticks are heavier as well as brighter; colour never carries the state alone. */
export type ChatDeliveryStatus = "sending" | "sent" | "delivered" | "read" | "failed";
/** Place in a run of one sender. Corners are tight where two bubbles of a run meet, in either writing direction. */
export type ChatBubblePosition = "single" | "first" | "middle" | "last";
/** A reply snapshot; retain its message identity even when the target is outside the loaded history. */
export interface ChatQuote { messageId: string; sender: string; text: string }
/** An emoji count, optionally interactive and selected by the current reader. */
export interface ChatReaction { emoji: string; count: number; selected?: boolean; onPress?: () => void }

function ReactionSpace({ isOut, children }: { isOut: boolean; children: ReactNode }) {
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
      cn("absolute inset-x-0 -top-2 z-raised flex max-w-full flex-wrap items-center gap-1 px-2", isOut && "justify-end")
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
  /** Time formatted by the consumer in the thread locale/timezone, e.g. 17:57. Leave out only for a draft. */
  time?: string;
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
  /** Content below the body of chat bubble; provide it for timestamps or actions. A draft puts it below the bubble. */
  footer?: ReactNode;
  /** Media attachment type shown by chat bubble; provide it when the message includes an attachment. */
  media?: ReactNode;
  /** Consumer clears this after a quoted-message jump to replay the flash. */
  highlighted?: boolean;
  /** Visual selection state; consumers own multi-select behavior. */
  selected?: boolean;
  /** Fallback callback for reaction chips without their own onPress. */
  onReactionClick?: (reaction: ChatReaction) => void;
  /** Delivery state shown beside the time. `draft` is a prepared message that has not been sent. */
  status?: ChatDeliveryStatus | "draft";
  /** Draft only: says that it was not sent. Text or a node. @default "Not sent" */
  draftLabel?: ReactNode;
  /** Draft only: makes the text a button, for example to edit it. */
  onOpen?: () => void;
  /** Draft only: name of that button. */
  openLabel?: string;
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

/** One to three emoji and nothing else, which are shown large. */
const EMOJI_ONLY = /^(?:(?:\p{RI}\p{RI}|\p{Extended_Pictographic}(?:\uFE0F|\p{EMod})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{EMod})?)*)\s*){1,3}$/u;

function PlainText({ text }: { text: string }) {
  // Its own direction, so a full stop stays at the end of an English line in an Arabic app.
  return <span dir="auto" className={cn("whitespace-pre-wrap wrap-anywhere", EMOJI_ONLY.test(text) && "chat-text-emoji")}>{text.split(/(https?:\/\/[^\s<>]+)/gi).map((part, index) => {
    if (!/^https?:\/\//i.test(part)) return part;
    const url = part.replace(/[.,!?;:]+$/, "").replace(/\)+$/, (suffix) => {
      const opens = (part.match(/\(/g) ?? []).length;
      const closes = (part.match(/\)/g) ?? []).length;
      return suffix.slice(0, Math.max(0, suffix.length - Math.max(0, closes - opens)));
    });
    return <span key={index}><Link href={url}>{url}</Link>{part.slice(url.length)}</span>;
  })}</span>;
}

function Unavailable({ label, className }: { label?: string; className?: string }) {
  const t = useKitMessages();
  return <span data-slot="chat-media-unavailable" className={cn("chat-inset flex items-center gap-2 bg-background-sunken p-3 text-xs text-foreground-secondary", className)}><Icon as={ImageOff} tone="inherit" />{label ? <span>{label} · {t("Media unavailable")}</span> : t("Media unavailable")}</span>;
}
function ChatImage({ attachment, single }: { attachment: Extract<ChatAttachment, { kind: "image" }>; single: boolean }) {
  const t = useKitMessages();
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!attachment.src || failedSrc === attachment.src) return <Unavailable />;
  // One photo keeps its own shape within limits; 4:3 holds its place until it has loaded.
  const image = <img src={attachment.src} alt={attachment.alt} loading="lazy" onError={() => setFailedSrc(attachment.src)} className={cn("w-full object-cover", single ? "max-h-(--size-step-96) min-h-(--size-step-24) aspect-[auto_4/3]" : "aspect-square h-full")} />;
  return attachment.onOpen ? <Button variant="ghost" aria-label={t("Open {name}", { name: attachment.alt })} onPress={attachment.onOpen} className="h-auto min-w-0 overflow-hidden rounded-none p-0 focus-visible:ring-inset">{image}</Button> : <span className="block min-w-0 overflow-hidden">{image}</span>;
}
/** `isFirst` and `isLast`: the attachments start or end the bubble, so their corners follow it. */
function Attachments({ attachments, isFirst, isLast }: { attachments: readonly ChatAttachment[]; isFirst: boolean; isLast: boolean }) {
  const t = useKitMessages();
  const images = attachments.filter((a): a is Extract<ChatAttachment, { kind: "image" }> => a.kind === "image").slice(0, 4);
  const insetClass = (index: number) => cn("chat-inset", isFirst && !images.length && index === 0 && "chat-inset-top");
  const documentClass = "flex h-auto min-w-0 items-center justify-start gap-2.5 overflow-hidden bg-background-sunken p-2 pe-3.5 text-body";
  return <div data-slot="chat-attachments" aria-label={t("Message attachments")} className="flex min-w-0 flex-col gap-0.5">
    {images.length ? <div data-slot="chat-image-grid" className={cn("chat-inset grid w-(--size-step-80) max-w-full gap-0.5 overflow-hidden", isFirst && "chat-inset-top", isLast && "chat-inset-bottom", images.length === 1 ? "grid-cols-1" : "grid-cols-2")}>{images.map((a) => <ChatImage key={a.id} attachment={a} single={images.length === 1} />)}</div> : null}
    {attachments.filter((a) => a.kind !== "image").map((a, index) => {
      if (a.kind === "unavailable" || ((a.kind === "audio" || a.kind === "video") && (a.unavailable || !a.children))) return <Unavailable key={a.id} label={a.label} className={insetClass(index)} />;
      if (a.kind === "document") {
        const type = /\.([a-z0-9]{2,4})$/i.exec(a.name)?.[1]?.toUpperCase();
        const content = <><span className="flex size-(--size-step-9) shrink-0 items-center justify-center rounded-control bg-background-sunken"><Icon as={FileText} size="lg" tone="inherit" /></span><span className="min-w-0 text-start"><span className="block truncate font-medium">{a.name}</span>{a.size || type ? <span className="block text-2xs text-foreground-secondary">{type && a.size ? <span>{type} · </span> : type}{a.size ? <span>{a.size}</span> : null}</span> : null}</span></>;
        return a.onOpen ? <Button key={a.id} variant="ghost" onPress={a.onOpen} aria-label={t("Open {name}", { name: a.name })} className={cn(documentClass, insetClass(index))}>{content}</Button> : <div key={a.id} className={cn(documentClass, insetClass(index))}>{content}</div>;
      }
      if (a.kind === "audio" || a.kind === "video") return <div key={a.id} data-slot={`chat-${a.kind}`} role="group" aria-label={a.label} className={cn("min-w-0 overflow-hidden", insetClass(index))}>{a.children}</div>;
      return null;
    })}
  </div>;
}

const TICKS = { sending: Clock3, sent: Check, delivered: CheckCheck, read: CheckCheck, failed: CircleAlert } as const;

/**
 * One accessible chat article with grouped corners, media, reply and delivery metadata.
 * Use in ChatMessageGroup/ChatThread; rich documents use a children slot, not a second editor engine.
 * Deleted/unsupported states suppress original content, attachments, quotes, reactions and actions.
 * The look is the same for every channel; show where a conversation comes from in its header.
 */
export function ChatBubble({ messageId, sender, time = "", dateTime, direction, position = "single", text = "", children, status, draftLabel, onOpen, openLabel, edited, onRetry, quote, onQuoteClick, reactions = [], attachments = [], deleted, unsupported, actions, bodyClassName, tone = "primary", accent = false, header, footer, media, highlighted, selected, onReactionClick, className, ref, "aria-label": label, ...props }: ChatBubbleProps) {
  const t = useKitMessages();
  const { hoverProps, isHovered } = useHover({});
  const articleRef = useObjectRef(ref);
  const isOut = direction === "out";
  const placeholder = deleted ? t("This message was deleted") : unsupported ? t("Unsupported message") : undefined;
  const isDraft = status === "draft" && !placeholder;
  const delivery = status === "draft" ? undefined : status;
  const summary = placeholder ?? (text || attachments.map((a) => a.kind === "document" ? a.name : a.kind === "image" ? a.alt : a.label ?? t("Media unavailable")).join(", "));
  const unsent = draftLabel ?? t("Not sent");
  const statusLabel = delivery ? t(delivery) : "";
  const articleLabel = label ?? (isDraft ? t("{sender}: {text}, {status}", { sender, text: summary, status: typeof unsent === "string" ? unsent : t("Not sent") })
    : delivery ? t("{sender}, {time}: {text}, {status}", { sender, time, text: summary, status: statusLabel }) : t("{sender}, {time}: {text}", { sender, time, text: summary }));
  const visibleReactions = placeholder ? [] : reactions.filter((r) => r.count > 0);
  const isRich = !placeholder && children != null;
  const hasImage = !placeholder && attachments.some((a) => a.kind === "image");
  // A photo without words carries the time itself.
  const onPhoto = hasImage && !isRich && !text && !footer && attachments.every((a) => a.kind === "image");
  const isEdited = edited && !placeholder;
  const isWordless = !placeholder && !isRich && !text;
  const metaContents = <>{isEdited ? <span data-text={t("edited")} className="before:content-[attr(data-text)]" /> : null}<span data-text={time} className="before:content-[attr(data-text)]" />{delivery ? <Icon as={TICKS[delivery]} size="sm" className="text-current" /> : null}</>;
  const quoted = !placeholder && quote ? <span className="block min-w-0"><span className="block truncate font-semibold text-primary-text">{quote.sender}</span><span dir="auto" className="line-clamp-2 text-foreground-secondary wrap-anywhere">{quote.text}</span></span> : null;
  const top = <>
    {quoted && quote ? <div data-slot="chat-quote" className={cn("chat-inset min-w-0 overflow-hidden bg-background-sunken text-xs", !header && "chat-inset-top")}>
      {onQuoteClick ? <Button variant="ghost" onPress={() => onQuoteClick(quote.messageId)} aria-label={t("Reply to {sender}: {text}", { sender: quote.sender, text: quote.text })} className="block h-auto w-full min-w-0 whitespace-normal rounded-none border-s-3 border-primary py-1.5 ps-2.5 pe-3 text-start font-normal focus-visible:ring-inset">{quoted}</Button> : <div className="border-s-3 border-primary py-1.5 ps-2.5 pe-3">{quoted}</div>}
    </div> : null}
    {!placeholder && media ? <div data-slot="chat-media" className="min-w-0">{media}</div> : null}
    {!placeholder && attachments.length ? <Attachments attachments={attachments} isFirst={!header && !quote && !media} isLast={onPhoto} /> : null}
  </>;
  const article = { ...mergeProps(props, hoverProps), ref: articleRef, "data-highlighted": highlighted || undefined, "data-selected": selected || undefined, "data-hovered": isHovered || undefined, "data-slot": "chat-message", "data-chat-message": messageId, "data-direction": direction, "data-position": position, "aria-label": articleLabel, tabIndex: props.tabIndex ?? 0, className: cn("group/chat chat-message-width relative flex w-fit min-w-0 flex-col text-foreground outline-none", isOut ? "self-end" : "self-start", className) };
  const toolbar = actions && !placeholder ? <div data-slot="chat-actions" className={
    // position-exception: message actions and metadata float over a bubble
    cn("absolute -top-7 z-raised flex items-center gap-0.5 rounded-button-outer border border-border-subtle bg-background-raised p-0.5 shadow-card pointer-events-none opacity-0 group-hover/chat:pointer-events-auto group-hover/chat:opacity-100 group-focus-within/chat:pointer-events-auto group-focus-within/chat:opacity-100", isOut ? "end-0" : "start-0")
  }>{actions}</div> : null;

  if (isDraft) return <ChatBubbleContext.Provider value={articleRef}><article {...article}>
    {toolbar}
    <ChatDraft tone={tone} heading={header} label={unsent} onOpen={onOpen} openLabel={openLabel} before={top} footer={footer} isHighlighted={highlighted}>
      {children ?? (text ? <PlainText text={text} /> : null)}
    </ChatDraft>
  </article></ChatBubbleContext.Provider>;

  return <ChatBubbleContext.Provider value={articleRef}><article {...article}>
    {toolbar}
    <div data-slot="chat-bubble" data-bubble={isOut && tone !== "neutral" ? tone === "success" ? "success" : "out" : "in"} className={cn("relative flex min-w-0 flex-col p-1", highlighted && "chat-highlight", accent && "border-s-3 border-s-primary")}>
      {!placeholder && header ? <div data-slot="chat-header" className="flex min-w-0 items-center justify-between gap-2 px-2.5 pt-1 pb-0.5 text-xs text-foreground-secondary">{header}</div> : null}
      {top}
      <div className={onPhoto ?
        // position-exception: message actions and metadata float over a bubble
        "chat-scrim absolute end-3 bottom-3 rounded-pill px-2" : cn("px-2.5", isWordless ? "pt-1 pb-0.5" : "py-1.25", hasImage && "w-0 min-w-full")}><div data-slot="chat-body" className={cn("relative min-h-0 min-w-0 wrap-anywhere", isWordless ? "flex justify-end" : "chat-text", placeholder && "italic text-foreground-secondary", bodyClassName)}
        style={isRich ? { "--chat-meta": JSON.stringify(isEdited ? `${t("edited")} ${time}` : time), "--chat-ticks": delivery ? "1.125rem" : undefined } as CSSProperties : undefined}>
        {placeholder ? <span className="inline-flex items-center gap-1.5"><Icon as={Ban} size="sm" tone="inherit" />{placeholder}</span> : isRich ? <div data-slot="chat-content" className="min-w-0">{children}</div> : isWordless ? null : <PlainText text={text} />}
        {isRich || isWordless ? null : <span data-slot="chat-meta-reserve" aria-hidden="true" className="invisible inline-flex ps-2.5 select-none items-center gap-1 whitespace-nowrap text-2xs leading-4">{metaContents}</span>}
        <span data-slot="chat-meta" className={cn("flex items-center gap-1 whitespace-nowrap text-2xs leading-4 not-italic", !onPhoto && "text-foreground-secondary", isWordless ? "py-0.5" : isRich ? "justify-end pt-1" :
        // position-exception: message actions and metadata float over a bubble
        "absolute bottom-0 end-0")}>
          {isEdited ? <span>{t("edited")}</span> : null}
          <time dateTime={dateTime}>{time}</time>
          {delivery ? <Tooltip content={statusLabel}><span data-slot="chat-delivery" data-status={delivery} role="img" aria-label={statusLabel} tabIndex={0} className={cn("inline-flex rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring", delivery === "read" && !onPhoto && "text-primary-text")}><Icon as={TICKS[delivery]} size="sm" className={cn("text-current", delivery === "read" && "[stroke-width:2.25]")} /></span></Tooltip> : null}
        </span>
      </div></div>
      {!placeholder && footer ? <div data-slot="chat-footer" className="min-w-0 px-2.5 pb-1.5 text-xs text-foreground-secondary">{footer}</div> : null}
    </div>
    {delivery === "failed" && !placeholder ? <div data-slot="chat-failed" className={cn("flex items-center gap-1.5 px-2 pt-1 text-xs text-destructive", isOut && "self-end")}>
      <Icon as={CircleAlert} size="xs" tone="inherit" /><span className="inline-block first-letter:uppercase">{t("failed")}</span>
      {onRetry ? <Button variant="link" size="xs" onPress={onRetry} aria-label={t("Retry sending message")} className={cn("flex w-fit gap-1 text-xs text-destructive underline", isOut && "self-end")}>{t("Retry")}</Button> : null}
    </div> : null}
    {visibleReactions.length ? <ReactionSpace isOut={isOut}>
      {visibleReactions.map((r) => {
        const name = t("{emoji}, {count} reactions", { emoji: r.emoji, count: r.count });
        return r.onPress || onReactionClick ? <Button key={r.emoji} variant="outline" size="xs" shape="pill" onPress={r.onPress ?? (() => onReactionClick?.(r))} aria-label={name} aria-pressed={r.selected ?? false} className={cn("h-(--size-step-6) gap-1 border-border px-2 ring-2 ring-chat bg-background-raised hover:bg-background-raised pressed:bg-background-raised aria-pressed:bg-background-raised hover:border-border-strong", r.selected && "border-primary text-primary-text aria-pressed:text-primary-text hover:border-primary")}><span aria-hidden>{r.emoji}</span><span>{r.count}</span></Button> : <Badge key={r.emoji} variant="outline" size="md" aria-label={name} className="gap-1 rounded-pill bg-background-raised ring-2 ring-chat"><span aria-hidden>{r.emoji}</span><span>{r.count}</span></Badge>;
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
  const run = <div className="col-start-2 flex min-w-0 flex-col gap-0.75">{children}</div>;
  return <div {...props} ref={ref} data-slot="chat-message-group" data-direction={direction} className={cn("relative flex min-w-0 flex-col gap-1", className)}>
    {direction === "in" && showSender ? <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-1">
      <div data-slot="chat-sender" className="col-start-2 ps-3.5 text-xs font-medium text-foreground-secondary">{sender}</div>
      <Avatar name={sender} src={avatarSrc} size="lg" aria-hidden className="col-start-1 row-start-2 self-end" />
      {run}
    </div> : <>
      {direction === "out" && originLabel ? <div data-slot="chat-origin" className="pe-3.5 text-end text-2xs text-foreground-secondary">{originLabel}</div> : null}
      {run}
    </>}
  </div>;
}

/** Quiet date text that stays in view while its day scrolls. It covers messages only behind its own words. Pass a groupChatMessages label, not unread state. */
export function ChatDaySeparator({ children, className, ref, ...props }: ComponentProps<"div">) {
  return <div {...props} ref={ref} data-slot="chat-day-separator" className={cn("pointer-events-none sticky top-0 z-sticky flex justify-center py-1.5", className)}><span className="rounded-pill bg-chat px-3 py-0.5 text-xs font-medium text-foreground-tertiary">{children}</span></div>;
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

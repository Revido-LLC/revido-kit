"use client";

import { AlertTriangle, Ban, Check, Copy, Pencil, Sparkles, type LucideIcon, type LucideProps } from "lucide-react";
import { Fragment, forwardRef, isValidElement, useCallback, useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { useLocale, useObjectRef } from "react-aria";
import { cn } from "../../lib/cn";
import { cachedDateTimeFormat } from "../../lib/intl-formatters";
import { Button } from "../button/button";
import { AttachmentList } from "../attachment/attachment-list";
import type { AttachmentItem } from "../attachment/attachment-chip";
import { iconRegistry, type IconName } from "../icon/icon-registry";
import { Menu, MenuItem } from "../menu/menu";
import { Tooltip } from "../tooltip/tooltip";

export type MessageStatus = "complete" | "streaming" | "cancelled" | "failed";

export interface MessageProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Ref to the article root. */
  ref?: Ref<HTMLElement>;
  /** Who wrote it. `user`: a raised right-aligned card. `assistant`: full width on the left. */
  from: "user" | "assistant";
  /** The message content: text, tables, cards, work steps. Blocks stack with a small gap. */
  children: ReactNode;
  /** Name shown above a visible-identity assistant message and included in the article's accessible name. Pass a translation for non-English UIs. @default "Assistant" for assistant, "You" for user */
  author?: string;
  /** Show the assistant mark and visible author, or start its body flush left. Ignored for user messages. @default "shown" */
  identity?: "shown" | "hidden" | "inline";
  /** `floating` places meta at the top end without moving content. On touch, a 500 ms hold opens Copy and model in a menu unless `actions` is supplied; then the meta row stays in normal flow so custom actions remain reachable. @default "shown" */
  meta?: "shown" | "floating";
  /** Suppress the repeated time in a grouped turn. Copy and model remain available. @default false */
  hideTimeRow?: boolean;
  /** Short display name of the model that wrote this message; keep the full name in the supplied action if needed. */
  model?: string;
  /** Mark in the leading column of an assistant message, for example `<Avatar />`. @default `<MessageMark />`. `null` removes the column. Ignored for a user message. */
  avatar?: ReactNode;
  /** ISO time the message was sent. No time is shown when it is missing or not a valid date. */
  sentAt?: string;
  /** The current time, for deciding "today" and for tests. @default new Date() */
  now?: Date;
  /** IANA zone for the shown time. @default the browser zone */
  timeZone?: string;
  /** Where the message came from when it was not written here, for example "From Slack". */
  origin?: ReactNode;
  /** Follows another message from the same author: when identity is shown, the mark is hidden but keeps its column, and the name is only read by screen readers. @default false */
  continued?: boolean;
  /** `streaming` marks the message busy; `cancelled` and `failed` add a status line under the content. @default "complete" */
  status?: MessageStatus;
  /** Status line of a cancelled message. Pass a translation for non-English UIs. @default "This response was cancelled. Any visible text is a saved partial response." */
  cancelledLabel?: string;
  /** Status line of a failed message. Pass a translation for non-English UIs. @default "This response did not finish. Review what was saved before retrying." */
  failedLabel?: string;
  /** Quiet actions in the message's meta row, for example copy or retry under an assistant reply, or `MessageEditButton` under a user message. Revealed on hover or keyboard focus; shown in the normal meta row on touch, including with `meta="floating"` (which disables the touch hold menu). */
  actions?: ReactNode;
  /** Text for a built-in copy action, evaluated on press when passed as a function. Shown before `actions` for an assistant message; ignored for user and streaming messages. */
  copyText?: string | (() => string);
  /** Inline editor shown in place of a user message while it is being edited, for example an EditorComposer prefilled with the message. Ignored for an assistant message. */
  editor?: ReactNode;
  /** Read-only files belonging to this turn. */
  attachments?: readonly AttachmentItem[];
  /** Open a sent file in an application-owned preview. */
  onOpenAttachment?: (item: AttachmentItem) => void;
  /** Accessible name for the sent file row. Pass a translation for non-English UIs. @default "Attachments" */
  attachmentsLabel?: string;
  /** Label for files beyond the first four. Pass a translation for non-English UIs. @default (count) => `+${count} more` */
  moreAttachmentsLabel?: (count: number) => string;
  /** File kind shown on sent cards. Pass a translation for non-English UIs. @default derived from MIME type and extension */
  attachmentTypeLabel?: (item: AttachmentItem) => string;
}

export interface MessageCopyButtonProps extends Omit<HTMLAttributes<HTMLSpanElement>, "onCopy"> {
  /** Ref to the root span. */
  ref?: Ref<HTMLSpanElement>;
  /** The text to copy, or a function returning it (called on press, so an expensive conversion such as Markdown export only runs when used). */
  text: string | (() => string);
  /** Accessible name and tooltip at rest. Pass a translation for non-English UIs. @default "Copy" */
  label?: string;
  /** Shown for 2 seconds after a successful copy. Pass a translation for non-English UIs. @default "Copied" */
  copiedLabel?: string;
  /** Shown for 2 seconds when the clipboard is unavailable or refuses. Pass a translation for non-English UIs. @default "Couldn't copy" */
  failedLabel?: string;
  /** Called after each attempt, with the outcome. */
  onCopy?: (result: "copied" | "failed") => void;
}

export interface MessageEditButtonProps extends Omit<HTMLAttributes<HTMLSpanElement>, "onPress"> {
  /** Ref to the root span. */
  ref?: Ref<HTMLSpanElement>;
  /** Called on press, typically to show the message's inline `editor`. */
  onPress: () => void;
  /** Accessible name and tooltip. Pass a translation for non-English UIs. @default "Edit" */
  label?: string;
  /** Blocks editing, for example while a reply is still streaming. */
  isDisabled?: boolean;
}

export interface MessageMarkProps extends HTMLAttributes<HTMLSpanElement> {
  /** Ref to the mark root. */
  ref?: Ref<HTMLSpanElement>;
  /** Leading glyph. The brand tone defaults to Rev's filled spark; neutral defaults to Sparkles. */
  icon?: LucideIcon | IconName;
  /** `brand` uses the Kit's primary tint for an assistant with a product identity. @default "neutral" */
  tone?: "neutral" | "brand";
  /** A breathing ring while the assistant is waiting; static under reduced motion. */
  busy?: boolean;
  /** Compact mark for an inline author line. @default false */
  inline?: boolean;
}

// Day keys only need to be stable and comparable, so use fixed Gregorian dates and Latin digits.
const KEY_LOCALE = "en-US";

/** Calendar day of `date` in `timeZone` as `YYYY-MM-DD`. */
function dayKey(date: Date, timeZone: string | undefined) {
  const parts = cachedDateTimeFormat(KEY_LOCALE, { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const part = (type: string) => parts.find((entry) => entry.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function hasBody(node: ReactNode): boolean {
  if (node == null || typeof node === "boolean") return false;
  if (typeof node === "string") return node.trim().length > 0;
  if (Array.isArray(node)) return node.some(hasBody);
  if (isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment) return hasBody(node.props.children);
  return true;
}

function MessageMeta({ time, actions, align = "start", author, origin, model, floating = false, touchInline = false }: { time: ReactNode; actions?: ReactNode; align?: "start" | "end"; author?: string; origin?: ReactNode; model?: string; floating?: boolean; touchInline?: boolean }) {
  return <div data-slot="message-meta" data-floating={floating || undefined} className={cn("flex min-h-6 items-center gap-2 text-xs text-foreground-tertiary", align === "end" && "justify-end", floating && "pointer-events-none absolute end-0 -top-8 z-10 rounded-control border border-border-subtle bg-popover px-1 shadow-popover opacity-0 transition-opacity duration-(--duration-fast) pointer-fine:group-hover/message:pointer-events-auto pointer-fine:group-hover/message:opacity-100 group-focus-within/message:pointer-events-auto group-focus-within/message:opacity-100 motion-reduce:transition-none", floating && touchInline && "pointer-coarse:pointer-events-auto pointer-coarse:static pointer-coarse:mt-1 pointer-coarse:w-full pointer-coarse:border-0 pointer-coarse:bg-transparent pointer-coarse:px-0 pointer-coarse:shadow-none pointer-coarse:opacity-100")}>
    {origin != null ? <span data-slot="message-origin">{origin}</span> : null}
    {time}
    {model ? <span data-slot="message-model">{model}</span> : null}
    {actions != null ? <div data-slot="message-actions" className={cn("flex items-center gap-0.5", !floating && "opacity-0 transition-opacity duration-(--duration-fast) group-hover/message:opacity-100 group-focus-within/message:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none")}>{actions}</div> : null}
    {author != null ? <span className="sr-only start-0">{author}</span> : null}
  </div>;
}

/**
 * A quiet assistant mark for Message and TypingIndicator. Use it when no
 * custom avatar is needed; omit it when the author already has a visual mark.
 */
const RevIcon = forwardRef<SVGSVGElement, LucideProps>(function RevIcon({ size = 24, color = "currentColor", ...props }, ref) {
  return <svg ref={ref} {...props} data-rev-icon="" xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill={color} stroke="none" aria-hidden>
    <path d="M10.5 5.5Q11.4 12.6 18.5 13.5Q11.4 14.4 10.5 21.5Q9.6 14.4 2.5 13.5Q9.6 12.6 10.5 5.5Z" />
    <path d="M18.5 1.5Q18.95 4.55 22 5Q18.95 5.45 18.5 8.5Q18.05 5.45 15 5Q18.05 4.55 18.5 1.5Z" />
  </svg>;
}) as LucideIcon;

export function MessageMark({ icon, tone = "neutral", busy = false, inline = false, className, ref, ...props }: MessageMarkProps) {
  icon ??= tone === "brand" ? RevIcon : Sparkles;
  const Icon = typeof icon === "string" ? Object.hasOwn(iconRegistry, icon) ? iconRegistry[icon] : undefined : icon;
  return (
    <span ref={ref} aria-hidden data-slot="message-mark" data-tone={tone} data-busy={busy || undefined} className={cn("relative flex shrink-0 items-center justify-center rounded-pill", inline ? "size-5" : "size-7", tone === "brand" ? "bg-primary-subtle text-primary-text" : "bg-secondary text-secondary-foreground", className)} {...props}>
      {busy ? <span data-slot="message-mark-ring" className="animate-mark-breathe absolute inset-0 rounded-pill ring-2 ring-primary/40" /> : null}
      {Icon ? <Icon className={inline ? "size-3" : "size-3.5"} strokeWidth={1.5} /> : null}
    </span>
  );
}

function useMessageCopy(text: string | (() => string), label = "Copy", copiedLabel = "Copied", failedLabel = "Couldn't copy", onCopy?: MessageCopyButtonProps["onCopy"]) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current); }, []);
  const currentLabel = result === "copied" ? copiedLabel : result === "failed" ? failedLabel : label;
  const copy = async () => {
    if (timer.current !== null) clearTimeout(timer.current);
    let outcome: "copied" | "failed" = "failed";
    try {
      const value = typeof text === "function" ? text() : text;
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(value);
      outcome = "copied";
    } catch {
      outcome = "failed";
    }
    setResult(outcome);
    onCopy?.(outcome);
    timer.current = setTimeout(() => { setResult(null); timer.current = null; }, 2000);
  };
  return { result, currentLabel, copiedLabel, failedLabel, copy };
}

type CopyAction = ReturnType<typeof useMessageCopy>;

function MessageCopyControl({ action, className, ref, ...props }: Omit<MessageCopyButtonProps, "text" | "label" | "copiedLabel" | "failedLabel" | "onCopy"> & { action: CopyAction }) {
  return <span ref={ref} {...props} data-slot="message-copy-button" className={cn("inline-flex items-center", className)}>
    <Tooltip content={action.currentLabel}>
      <Button variant="ghost" size="icon-sm" aria-label={action.currentLabel} onPress={action.copy}>
        {action.result === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
      </Button>
    </Tooltip>
    <span role="status" aria-live="polite" className="sr-only">{action.result === "copied" ? action.copiedLabel : action.result === "failed" ? action.failedLabel : null}</span>
  </span>;
}

/**
 * A quiet copy action for an assistant message's actions row. Use it when the
 * application can supply the exact text to copy; do not use it for an unfinished reply.
 */
export function MessageCopyButton({ text, label = "Copy", copiedLabel = "Copied", failedLabel = "Couldn't copy", onCopy, ...props }: MessageCopyButtonProps) {
  const action = useMessageCopy(text, label, copiedLabel, failedLabel, onCopy);
  return <MessageCopyControl action={action} {...props} />;
}

/**
 * A quiet edit action for a user message's actions row. Use it when the
 * application can replace the message, for example to resend it with changes.
 */
export function MessageEditButton({ onPress, label = "Edit", isDisabled, className, ref, ...props }: MessageEditButtonProps) {
  return <span ref={ref} {...props} data-slot="message-edit-button" className={cn("inline-flex items-center", className)}>
    <Tooltip content={label}>
      <Button variant="ghost" size="icon-sm" aria-label={label} disabled={isDisabled} onPress={onPress}>
        <Pencil aria-hidden />
      </Button>
    </Tooltip>
  </span>;
}

/**
 * One turn in a conversation. Use for assistant replies and raised user cards;
 * use TypingIndicator before the assistant has begun a reply.
 */
export function Message({
  from,
  children,
  author = from === "assistant" ? "Assistant" : "You",
  identity = "shown",
  meta = "shown",
  hideTimeRow = false,
  model,
  avatar,
  sentAt,
  now = new Date(),
  timeZone,
  origin,
  continued = false,
  status = "complete",
  cancelledLabel = "This response was cancelled. Any visible text is a saved partial response.",
  failedLabel = "This response did not finish. Review what was saved before retrying.",
  actions,
  copyText,
  editor,
  attachments,
  onOpenAttachment,
  attachmentsLabel = "Attachments",
  moreAttachmentsLabel = (count) => `+${count} more`,
  attachmentTypeLabel,
  className,
  ref,
  ...props
}: MessageProps) {
  const { locale } = useLocale();
  const articleRef = useObjectRef(ref);
  const copyAction = useMessageCopy(copyText ?? "");
  const [touchMenuOpen, setTouchMenuOpen] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdStart = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const removeHoldListeners = useRef<(() => void) | null>(null);
  const longPressFired = useRef(false);
  const canCopy = from === "assistant" && copyText != null && status !== "streaming";
  const hasTouchMenu = from === "assistant" && meta === "floating" && actions == null && (canCopy || !!model);
  const cancelHold = useCallback(() => {
    if (holdTimer.current !== null) clearTimeout(holdTimer.current);
    holdTimer.current = null;
    holdStart.current = null;
    removeHoldListeners.current?.();
    removeHoldListeners.current = null;
  }, []);
  useEffect(() => () => cancelHold(), [cancelHold]);
  useEffect(() => {
    if (!touchMenuOpen) return;
    const onScroll = () => {
      longPressFired.current = false;
      setTouchMenuOpen(false);
    };
    window.addEventListener("scroll", onScroll, true);
    return () => window.removeEventListener("scroll", onScroll, true);
  }, [touchMenuOpen]);
  useEffect(() => {
    if (!hasTouchMenu) {
      cancelHold();
      longPressFired.current = false;
      setTouchMenuOpen(false);
    }
  }, [cancelHold, hasTouchMenu]);
  const date = sentAt ? new Date(sentAt) : null;
  const validDate = date !== null && Number.isFinite(date.getTime());
  const absolute = validDate ? cachedDateTimeFormat(locale, { timeZone, dateStyle: "medium", timeStyle: "short" }).format(date) : null;
  const shownTime = validDate ? cachedDateTimeFormat(locale, dayKey(date, timeZone) === dayKey(now, timeZone)
    ? { timeZone, timeStyle: "short" }
    : { timeZone, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date) : null;
  const time = validDate && !hideTimeRow ? <time dateTime={sentAt} title={absolute ?? undefined}>{shownTime}</time> : null;
  const files = attachments?.length ? <AttachmentList items={attachments} variant="card" maxVisible={4} onOpen={onOpenAttachment} aria-label={attachmentsLabel} moreLabel={moreAttachmentsLabel} typeLabel={attachmentTypeLabel} className={from === "assistant" ? "mt-1.5" : undefined} /> : null;
  const namedTime = shownTime ? `${author}, ${shownTime}` : author;

  if (from === "user" && editor != null) {
    return (
      <article ref={articleRef} data-slot="message" data-from="user" data-status={status} data-editing="true" aria-label={namedTime} className={cn("group/message flex min-w-0", className)} {...props}>
        <div data-slot="message-editor" className="w-full min-w-0">{editor}</div>
      </article>
    );
  }

  if (from === "user") {
    return (
      <article ref={articleRef} data-slot="message" data-from="user" data-status={status} aria-label={namedTime} className={cn("group/message flex min-w-0 justify-end", className)} {...props}>
        <div className="flex min-w-0 max-w-[85%] flex-col items-end gap-1.5">
          {hasBody(children) ? <div data-slot="message-bubble" className="min-w-0 max-w-full rounded-card border border-border-subtle bg-background-raised px-3 py-2 text-foreground shadow-card">
            <div data-slot="message-body" className="flex min-w-0 flex-col gap-3 text-body leading-relaxed">{children}</div>
          </div> : null}
          {files}
          <MessageMeta time={time} align="end" author={author} origin={origin} actions={actions} model={model} />
        </div>
      </article>
    );
  }

  return (
    <article ref={articleRef} data-slot="message" data-from="assistant" data-status={status} aria-label={namedTime} aria-busy={status === "streaming" || undefined} className={cn("group/message relative flex min-w-0 items-start gap-3", className)} {...props}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        if (!hasTouchMenu || event.pointerType !== "touch" || event.defaultPrevented || !articleRef.current?.contains(event.target as Node)) return;
        cancelHold();
        longPressFired.current = false;
        holdStart.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
        const onMove = (move: PointerEvent) => {
          const start = holdStart.current;
          if (start && move.pointerId === start.pointerId && Math.hypot(move.clientX - start.x, move.clientY - start.y) > 10) cancelHold();
        };
        const onEnd = (end: PointerEvent) => {
          if (end.pointerId === holdStart.current?.pointerId) cancelHold();
        };
        const onScroll = () => {
          cancelHold();
          longPressFired.current = false;
          setTouchMenuOpen(false);
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onEnd);
        window.addEventListener("pointercancel", onEnd);
        window.addEventListener("scroll", onScroll, true);
        removeHoldListeners.current = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onEnd);
          window.removeEventListener("pointercancel", onEnd);
          window.removeEventListener("scroll", onScroll, true);
        };
        holdTimer.current = setTimeout(() => {
          cancelHold();
          longPressFired.current = true;
          setTouchMenuOpen(true);
        }, 500);
      }}
      onContextMenu={(event) => {
        props.onContextMenu?.(event);
        if (longPressFired.current) {
          event.preventDefault();
          longPressFired.current = false;
        }
      }}>
      {identity === "shown" && avatar !== null ? (
        <span data-slot="message-avatar" className={cn("mt-0.5 hidden shrink-0 md:block", continued && "invisible")}>
          {avatar ?? <MessageMark />}
        </span>
      ) : null}
      <div className="min-w-0 flex-1">
        {identity === "shown" || identity === "inline" ? <header data-slot="message-header" className={cn("mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-foreground-tertiary", continued && origin == null && "sr-only")}>
          {identity === "inline" && !continued ? <span data-slot="message-inline-mark">{avatar ?? <MessageMark inline />}</span> : null}
          {identity === "shown" && !continued && avatar !== null ? <span data-slot="message-inline-mark" className="md:hidden">{avatar ?? <MessageMark inline />}</span> : null}
          <span className={cn("font-medium text-foreground", continued && "sr-only")}>{author}</span>
          {origin != null ? <span data-slot="message-origin">{origin}</span> : null}
        </header> : null}
        {hasBody(children) ? <div data-slot="message-body" className="flex min-w-0 flex-col gap-3 text-body leading-relaxed text-foreground">{children}</div> : null}
        {files}
        {status === "cancelled" ? (
          <p role="status" data-slot="message-status" className="mt-2 flex items-center gap-1.5 text-xs text-foreground-tertiary">
            <Ban aria-hidden className="size-3.5 shrink-0" strokeWidth={1.5} />{cancelledLabel}
          </p>
        ) : status === "failed" ? (
          <p role="status" data-slot="message-status" className="mt-2 flex items-center gap-1.5 text-xs text-warning">
            <AlertTriangle aria-hidden className="size-3.5 shrink-0" strokeWidth={1.5} />{failedLabel}
          </p>
        ) : null}
        <MessageMeta time={time} origin={identity === "hidden" ? origin : undefined} model={model} floating={meta === "floating"} touchInline={meta === "floating" && actions != null} actions={canCopy || actions != null ? <>{canCopy ? <MessageCopyControl action={copyAction} /> : null}{actions}</> : null} />
      </div>
      {hasTouchMenu ? <Menu triggerRef={articleRef} isOpen={touchMenuOpen} onOpenChange={(open) => { setTouchMenuOpen(open); if (!open) longPressFired.current = false; }} placement="top end" aria-label="Message actions">
        {canCopy ? <MenuItem id="copy" leading={{ kind: "icon", icon: <Copy /> }} onAction={() => { setTouchMenuOpen(false); longPressFired.current = false; void copyAction.copy(); }}>{copyAction.currentLabel}</MenuItem> : null}
        {model ? <MenuItem id="model" isDisabled>{model}</MenuItem> : null}
      </Menu> : null}
    </article>
  );
}

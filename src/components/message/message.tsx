"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { AlertTriangle, Ban, Check, Copy, Pencil, Sparkles, type LucideIcon } from "lucide-react";
import { Fragment, isValidElement, useEffect, useRef, useState, type HTMLAttributes, type PointerEvent as ReactPointerEvent, type ReactNode, type Ref } from "react";
import { useLocale, useObjectRef } from "react-aria";
import { cn } from "../../lib/cn";
import { cachedDateTimeFormat } from "../../lib/intl-formatters";
import { Button } from "../button/button";
import { AttachmentList } from "../attachment/attachment-list";
import type { AttachmentItem } from "../attachment/attachment-chip";
import { iconRegistry, type IconName } from "../icon/icon-registry";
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
  /** Kept for compatibility. Time and actions float for both values. @default "shown" */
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
  /** Quiet actions in the floating toolbar, for example retry under an assistant reply or `MessageEditButton` under a user message. Revealed on hover, keyboard focus, or touch tap. */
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
  /** Leading glyph. The brand tone uses the Revido assistant glyph; neutral defaults to Sparkles. */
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

function MessageMeta({ time, actions, align = "start", author, origin, model, touchOpen }: { time: ReactNode; actions?: ReactNode; align?: "start" | "end"; author?: string; origin?: ReactNode; model?: string; touchOpen: boolean }) {
  const t = useKitMessages();
  return <div data-slot="message-meta" data-floating="true" data-touch-open={touchOpen || undefined} role="group" aria-label={t("Message actions")} className={cn(
  // position-exception: message actions and focus ring float over content
  "pointer-events-none absolute bottom-0 z-raised flex min-h-(--size-step-7) max-w-full translate-y-[calc(100%+0.25rem)] items-center gap-1 rounded-control border border-border-subtle bg-popover px-1 text-xs text-foreground-tertiary shadow-popover opacity-0 transition-opacity duration-(--duration-fast) pointer-fine:group-hover/message:pointer-events-auto pointer-fine:group-hover/message:opacity-100 group-focus-within/message:pointer-events-auto group-focus-within/message:opacity-100 motion-reduce:transition-none", align === "end" ? "end-0" : "start-0", touchOpen && "pointer-coarse:pointer-events-auto pointer-coarse:opacity-100")}>
    {origin != null ? <span data-slot="message-origin">{origin}</span> : null}
    {time}
    {model ? <span data-slot="message-model">{model}</span> : null}
    {actions != null ? <div data-slot="message-actions" className="flex items-center gap-0.5">{actions}</div> : null}
    {author != null ? <span className="sr-only start-0">{author}</span> : null}
  </div>;
}

/**
 * A quiet assistant mark for Message and TypingIndicator. Use it when no
 * custom avatar is needed; omit it when the author already has a visual mark.
 */
export function MessageMark({ icon, tone = "neutral", busy = false, inline = false, className, ref, ...props }: MessageMarkProps) {
  icon ??= tone === "brand" ? iconRegistry["revido-assistant"] : Sparkles;
  const Icon = typeof icon === "string" ? Object.hasOwn(iconRegistry, icon) ? iconRegistry[icon] : undefined : icon;
  return (
    <span ref={ref} aria-hidden data-slot="message-mark" data-tone={tone} data-busy={busy || undefined} className={cn("relative flex shrink-0 items-center justify-center rounded-pill", inline ? "size-(--size-step-5)" : "size-(--size-step-7)", tone === "brand" ? "bg-primary-subtle text-primary-text" : "bg-secondary text-secondary-foreground", className)} {...props}>
      {busy ? <span data-slot="message-mark-ring" className={
        // position-exception: message actions and focus ring float over content
        "animate-mark-breathe absolute inset-0 rounded-pill ring-2 ring-primary/40"
      } /> : null}
      {Icon ? <Icon className={inline ? "size-(--size-step-3)" : "size-(--size-step-3-5)"} strokeWidth={1.5} /> : null}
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
      <Button variant="ghost" size="icon-xs" aria-label={action.currentLabel} onPress={action.copy}>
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
export function MessageCopyButton({ text, label: labelOverride, copiedLabel: copiedLabelOverride, failedLabel: failedLabelOverride, onCopy, ...props }: MessageCopyButtonProps) {
  const t = useKitMessages();
  const label = labelOverride ?? t("Copy");
  const copiedLabel = copiedLabelOverride ?? t("Copied");
  const failedLabel = failedLabelOverride ?? t("Couldn't copy");
  const action = useMessageCopy(text, label, copiedLabel, failedLabel, onCopy);
  return <MessageCopyControl action={action} {...props} />;
}

/**
 * A quiet edit action for a user message's actions row. Use it when the
 * application can replace the message, for example to resend it with changes.
 */
export function MessageEditButton({ onPress, label: labelOverride, isDisabled, className, ref, ...props }: MessageEditButtonProps) {
  const t = useKitMessages();
  const label = labelOverride ?? t("Edit");
  return <span ref={ref} {...props} data-slot="message-edit-button" className={cn("inline-flex items-center", className)}>
    <Tooltip content={label}>
      <Button variant="ghost" size="icon-xs" aria-label={label} disabled={isDisabled} onPress={onPress}>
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
  meta: _meta = "shown",
  hideTimeRow = false,
  model,
  avatar,
  sentAt,
  now = new Date(),
  timeZone,
  origin,
  continued = false,
  status = "complete",
  cancelledLabel: cancelledLabelOverride,
  failedLabel: failedLabelOverride,
  actions,
  copyText,
  editor,
  attachments,
  onOpenAttachment,
  attachmentsLabel: attachmentsLabelOverride,
  moreAttachmentsLabel: moreAttachmentsLabelOverride,
  attachmentTypeLabel,
  className,
  ref,
  ...props
}: MessageProps) {
  const t = useKitMessages();
  const cancelledLabel = cancelledLabelOverride ?? t("This response was cancelled. Any visible text is a saved partial response.");
  const failedLabel = failedLabelOverride ?? t("This response did not finish. Review what was saved before retrying.");
  const attachmentsLabel = attachmentsLabelOverride ?? t("Attachments");
  const moreAttachmentsLabel = moreAttachmentsLabelOverride ?? ((count: number) => t("+{count} more", { count }));
  const { locale } = useLocale();
  const articleRef = useObjectRef(ref);
  const copyAction = useMessageCopy(copyText ?? "");
  const [touchOpen, setTouchOpen] = useState(false);
  const touchStart = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const date = sentAt ? new Date(sentAt) : null;
  const validDate = date !== null && Number.isFinite(date.getTime());
  const canCopy = from === "assistant" && copyText != null && status === "complete";
  const canShowToolbar = status !== "streaming" && ((validDate && !hideTimeRow) || actions != null || canCopy || !!model || (from === "user" && origin != null) || (from === "assistant" && identity === "hidden" && origin != null));
  useEffect(() => {
    if (!touchOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (articleRef.current?.contains(event.target as Node)) return;
      setTouchOpen(false);
      if (articleRef.current?.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [articleRef, touchOpen]);
  useEffect(() => { if (status === "streaming") setTouchOpen(false); }, [status]);
  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    props.onPointerDown?.(event);
    touchStart.current = null;
    if (!canShowToolbar || event.defaultPrevented || event.pointerType !== "touch" || !(event.target instanceof Element) || event.target.closest("button,a,input,textarea,select,[contenteditable],[role=button],[data-slot=message-meta]")) return;
    touchStart.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    props.onPointerUp?.(event);
    const start = touchStart.current;
    touchStart.current = null;
    if (start && event.pointerId === start.pointerId && Math.hypot(event.clientX - start.x, event.clientY - start.y) <= 10) setTouchOpen((open) => !open);
  };
  const absolute = validDate ? cachedDateTimeFormat(locale, { timeZone, dateStyle: "medium", timeStyle: "short" }).format(date) : null;
  const shownTime = validDate ? cachedDateTimeFormat(locale, dayKey(date, timeZone) === dayKey(now, timeZone)
    ? { timeZone, timeStyle: "short" }
    : { timeZone, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date) : null;
  const time = validDate && !hideTimeRow ? <time dateTime={sentAt} title={absolute ?? undefined}>{shownTime}</time> : null;
  const files = attachments?.length ? <AttachmentList items={attachments} variant="card" maxVisible={4} onOpen={onOpenAttachment} aria-label={attachmentsLabel} moreLabel={moreAttachmentsLabel} typeLabel={attachmentTypeLabel}  /> : null;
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
      <article ref={articleRef} data-slot="message" data-from="user" data-status={status} aria-label={namedTime} className={cn("group/message relative flex min-w-0 justify-end rounded-control outline-none focus-visible:ring-2 focus-visible:ring-ring", className)} {...props} tabIndex={props.tabIndex ?? (canShowToolbar ? 0 : undefined)} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={(event) => { props.onPointerCancel?.(event); touchStart.current = null; }}>
        <div className="relative flex min-w-0 max-w-(--chat-bubble-max-width) flex-col items-end gap-1.5">
          {hasBody(children) ? <div data-slot="message-bubble" className="min-w-0 max-w-full rounded-card border border-border-subtle bg-muted px-3 py-2 text-foreground">
            <div data-slot="message-body" className="flex min-w-0 flex-col gap-3 text-body leading-relaxed">{children}</div>
          </div> : null}
          {files}
          {canShowToolbar ? <MessageMeta time={time} align="end" author={author} origin={origin} actions={actions} model={model} touchOpen={touchOpen} /> : null}
        </div>
      </article>
    );
  }

  return (
    <article ref={articleRef} data-slot="message" data-from="assistant" data-status={status} aria-label={namedTime} aria-busy={status === "streaming" || undefined} className={cn("group/message relative flex min-w-0 items-start gap-3 rounded-control outline-none focus-visible:ring-2 focus-visible:ring-ring", className)} {...props} tabIndex={props.tabIndex ?? (canShowToolbar ? 0 : undefined)} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={(event) => { props.onPointerCancel?.(event); touchStart.current = null; }}>
      {identity === "shown" && avatar !== null ? (
        <span data-slot="message-avatar" className={cn("hidden h-(--size-step-8) shrink-0 items-center md:flex", continued && "invisible")}>
          {avatar ?? <MessageMark />}
        </span>
      ) : null}
      <div className="relative flex min-w-0 flex-1 flex-col gap-1">
        {identity === "shown" || identity === "inline" ? <header data-slot="message-header" className={cn("flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-foreground-tertiary", continued && origin == null && "sr-only")}>
          {identity === "inline" && !continued ? <span data-slot="message-inline-mark">{avatar ?? <MessageMark inline />}</span> : null}
          {identity === "shown" && !continued && avatar !== null ? <span data-slot="message-inline-mark" className="md:hidden">{avatar ?? <MessageMark inline />}</span> : null}
          <span className={cn("font-medium text-foreground", continued && "sr-only")}>{author}</span>
          {origin != null ? <span data-slot="message-origin">{origin}</span> : null}
        </header> : null}
        {hasBody(children) ? <div data-slot="message-body" className="flex min-w-0 flex-col gap-3 text-body leading-relaxed text-foreground">{children}</div> : null}
        {files}
        {status === "cancelled" ? (
          <p role="status" data-slot="message-status" className="m-0 flex items-center gap-1.5 text-xs text-foreground-tertiary">
            <Ban aria-hidden className="size-(--size-step-3-5) shrink-0" strokeWidth={1.5} />{cancelledLabel}
          </p>
        ) : status === "failed" ? (
          <p role="status" data-slot="message-status" className="m-0 flex items-center gap-1.5 text-xs text-warning">
            <AlertTriangle aria-hidden className="size-(--size-step-3-5) shrink-0" strokeWidth={1.5} />{failedLabel}
          </p>
        ) : null}
        {canShowToolbar ? <MessageMeta time={time} origin={identity === "hidden" ? origin : undefined} model={model} touchOpen={touchOpen} actions={canCopy || actions != null ? <>{canCopy ? <MessageCopyControl action={copyAction} /> : null}{actions}</> : null} /> : null}
      </div>
    </article>
  );
}

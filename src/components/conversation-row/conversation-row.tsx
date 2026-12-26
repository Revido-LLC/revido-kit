"use client";

import type { ReactNode } from "react";
import { GridListItem, Text, type GridListItemProps } from "react-aria-components";
import { cn } from "../../lib/cn";
import { interactiveRow } from "../../lib/surface-styles";
import { conversationRowStyle as look } from "../../lib/thread-styles";
import { useKitMessages } from "../../providers/kit-messages";
import { OptionSelectionMark } from "../option/option-item-content";

export interface ConversationRowReply {
  /** Small icon before the text. */
  icon?: ReactNode;
  /** One line; it truncates. */
  text: ReactNode;
  /** An amount at the end; it is never cut. */
  value?: ReactNode;
}

export interface ConversationRowNotice {
  /** Small icon before the text. */
  icon?: ReactNode;
  /** One line; it truncates. */
  text: ReactNode;
  /** One small button, such as Undo. It is always visible. */
  action?: ReactNode;
  /** Color of the icon and text. @default "neutral" */
  tone?: "neutral" | "warning" | "danger";
}

export interface ConversationRowProps extends Omit<GridListItemProps, "className" | "children"> {
  className?: string;
  /** Who or what it is about. */
  title: ReactNode;
  /** Subject or last message. Without it the row says "No subject". */
  preview?: ReactNode;
  /** When it last changed, short: "10:32". */
  time?: ReactNode;
  /** A 40px avatar (`size="xl"`). Give it to every row or to none. */
  leading?: ReactNode;
  /** Third line: a prepared answer or your last message. */
  reply?: ConversationRowReply;
  /** Last line, for what must stay in view with its button: "Sending" with Undo, or "Price needed". Under `reply`, or alone. */
  notice?: ConversationRowNotice;
  /** Small badges at the end of the second line, at most 60% of it; longer ones truncate. */
  labels?: ReactNode;
  /** A 20px avatar (`size="sm"`) at the end of the last line. */
  owner?: ReactNode;
  /** One or two `quiet` `icon-sm` buttons, or one menu. Always visible on touch. */
  actions?: ReactNode;
  /** Bold title and full-strength preview, and "Unread" for screen readers. */
  isUnread?: boolean;
  /** Bold title, and "Waiting for a reply" for screen readers. */
  isWaiting?: boolean;
  /** `comfortable` gives the preview a second line. @default "default" */
  density?: "default" | "comfortable";
}

/**
 * One conversation, ticket or email in a `ListView`: who, when, about what, and what happens next. The list
 * gives it arrow keys and selection. With a mouse, `actions` take the place of the time and labels while the
 * row is hovered or focused from the keyboard; the row keeps its height and the amount stays.
 *
 * Use `ListRow` for tasks and records with properties, and `ListRowButton` outside a list.
 */
export function ConversationRow({
  title,
  preview,
  time,
  leading,
  reply,
  notice,
  labels,
  owner,
  actions,
  isUnread = false,
  isWaiting = false,
  density = "default",
  textValue,
  className,
  ...props
}: ConversationRowProps) {
  const t = useKitMessages();
  const hasPreview = preview != null && preview !== "";
  const swaps = actions != null;
  const hasReply = reply != null && ((reply.text != null && reply.text !== "") || reply.value != null);
  // Without a third line the owner closes the second one, so an owner alone never adds an empty line.
  const ownerNode = owner != null ? <span data-slot="conversation-row-owner" className="flex shrink-0 items-center">{owner}</span> : null;
  return (
    <GridListItem
      data-slot="conversation-row"
      data-unread={isUnread || undefined}
      textValue={textValue ?? (typeof title === "string" ? title : undefined)}
      className={cn(
        "relative min-w-0 outline-none",
        interactiveRow,
        look.row,
        // Rows sit 2px apart in a scrolling list: a ring outside the row would touch its neighbour or be cut off.
        "focus-visible:ring-inset selected:hover:bg-background-selected",
        className,
      )}
      {...props}
    >
      {({ selectionMode, isSelected }) => (
        <>
          {selectionMode === "multiple" ? <span className={look.leading}><OptionSelectionMark mode="multiple" isSelected={isSelected} /></span> : null}
          {leading != null ? <span data-slot="conversation-row-leading" className={look.leading}>{leading}</span> : null}
          {/* Columns: text, time, actions. The actions always hold their own width, so showing them moves nothing.
              The title keeps 40% of the row: a time longer than the rest is cut. */}
          <div className="grid min-w-0 flex-1 grid-cols-[minmax(40%,1fr)_auto_auto]">
            <span data-slot="conversation-row-title" className={cn("col-start-1 row-start-1 flex min-w-0 items-center", look.line, look.title, isUnread || isWaiting ? "font-semibold" : "font-medium")}>
              <span dir="auto" className="min-w-0 truncate">{title}</span>
            </span>
            {/* Names the row for screen readers, together with the title. */}
            <Text slot="description" elementType="div" className="contents">
              {isUnread ? <span className="sr-only">{t("Unread")}</span> : null}
              {isWaiting ? <span className="sr-only">{t("Waiting for a reply")}</span> : null}
              <span data-slot="conversation-row-preview" className={cn("col-start-1 row-start-2 flex min-w-0 items-start justify-between gap-3", look.preview, swaps ? "col-end-3 row-actions-idle:col-end-4" : "col-end-4")}>
                <span dir="auto" className={cn("min-w-0", density === "comfortable" ? "line-clamp-2 wrap-anywhere" : "truncate", !hasPreview ? "text-foreground-tertiary" : isUnread ? "text-foreground" : "text-foreground-secondary")}>{hasPreview ? preview : t("No subject")}</span>
                {labels != null || (ownerNode && !hasReply) ? (
                  <span className={cn("flex max-w-3/5 flex-1 shrink-0 items-center justify-end gap-1.5", look.line, swaps && "row-actions-shown:sr-only")}>
                    {labels != null ? <span data-slot="conversation-row-labels" className="flex min-w-0 items-center gap-1 *:min-w-0 *:shrink">{labels}</span> : null}
                    {hasReply ? null : ownerNode}
                  </span>
                ) : null}
              </span>
              {hasReply ? (
                <span data-slot="conversation-row-reply" className={cn("col-span-full row-start-3 flex min-w-0 items-center", look.reply)}>
                  {reply.icon != null ? <span aria-hidden className="flex shrink-0 items-center [&_svg]:size-(--size-step-3-5)">{reply.icon}</span> : null}
                  <span className="flex min-w-0 flex-1"><span dir="auto" className="min-w-0 truncate">{reply.text}</span></span>
                  {reply.value != null ? <span dir="auto" data-slot="conversation-row-value" className={cn("shrink-0 whitespace-nowrap", look.value)}>{reply.value}</span> : null}
                  {ownerNode}
                </span>
              ) : null}
              {time != null ? <span data-slot="conversation-row-time" className={cn("col-start-2 row-start-1 flex max-w-full min-w-0 items-center justify-self-end ps-3", look.line, look.time, swaps ? "row-actions-idle:col-end-4 row-actions-shown:sr-only" : "col-end-4")}><span className="min-w-0 truncate">{time}</span></span> : null}
              {notice ? (
                <span data-slot="conversation-row-notice" className={cn("col-start-1 col-end-3 row-start-4 flex min-w-0 items-center", look.reply, look.noticeTone[notice.tone ?? "neutral"])}>
                  {notice.icon != null ? <span aria-hidden className="flex shrink-0 items-center [&_svg]:size-(--size-step-3-5)">{notice.icon}</span> : null}
                  <span dir="auto" className="min-w-0 truncate">{notice.text}</span>
                </span>
              ) : null}
            </Text>
            {notice?.action != null ? (
              // Beside the description, not in it: a button is not part of the row's name.
              <div
                data-slot="conversation-row-notice-action"
                // A long label takes two lines before the button leaves a small screen.
                className="col-start-3 row-start-4 flex items-center justify-self-end ps-3 pt-1 *:h-auto *:min-h-control-height-sm *:shrink *:whitespace-normal"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => event.stopPropagation()}
              >
                {notice.action}
              </div>
            ) : null}
            {swaps ? (
              <div
                data-slot="conversation-row-actions"
                className="col-start-3 row-span-2 row-start-1 flex items-center gap-0.5 self-center ps-3 transition-opacity duration-(--duration-fast) ease-standard motion-reduce:transition-none pointer-coarse:gap-4 row-actions-idle:opacity-0"
                // Pressing an action never opens or selects the row.
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => event.stopPropagation()}
              >
                {actions}
              </div>
            ) : null}
          </div>
        </>
      )}
    </GridListItem>
  );
}

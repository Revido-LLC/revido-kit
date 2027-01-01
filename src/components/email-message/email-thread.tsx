"use client";

import { ChevronDown } from "lucide-react";
import { isValidElement, useEffect, useId, useRef, useState, type HTMLAttributes, type MouseEvent, type ReactElement, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
import { flattenChildren } from "../../lib/flatten-children";
import { useKitMessages } from "../../providers/kit-messages";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import type { EmailMessageProps } from "./email-message";
import type { AvatarShape } from "../avatar/avatar";
import { EmailRow, EmailThreadContext, isSurfaceClick, useExpansion } from "./email-row";

export interface EmailThreadProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Ref to the thread. */
  ref?: Ref<HTMLElement>;
  /** Subject, shown as the heading. */
  subject?: string;
  /** Badge or status beside the subject. Changes are announced. */
  meta?: ReactNode;
  /** Number of emails. @default the emails given, without drafts */
  count?: number;
  /** Who wrote last, shown while the thread is collapsed. */
  sender?: string;
  /** Picture of that sender. */
  avatarSrc?: string;
  /** `company` is a square with round corners. */
  avatarShape?: AvatarShape;
  /** Last activity, formatted by the app. */
  time?: string;
  /** ISO timestamp for `time`. */
  dateTime?: string;
  /** The collapsed thread has emails that are not read yet. */
  isUnread?: boolean;
  /**
   * EmailMessage elements, oldest first. The newest and unread ones start open. For a component of your own around
   * EmailMessage, repeat `isUnread`, `status` and `isHighlighted` on it: the thread reads them there.
   */
  children?: ReactNode;
  /** Emails that stay in view at the end; two or more before them fold. An unread, highlighted or draft email never folds. `Infinity` shows all. @default 3 */
  visibleCount?: number;
  /** Controlled open state. Any expansion prop makes the whole thread collapse to one row; it needs a `subject`. */
  isExpanded?: boolean;
  /** Open at first. @default true */
  defaultExpanded?: boolean;
  /** The thread was opened or closed; load its emails here. */
  onExpandedChange?: (expanded: boolean) => void;
}

type Item = ReactElement<Partial<EmailMessageProps>>;

/** Index of the first email that has to stay visible whatever the count says. */
function firstPinned(items: readonly Item[]): number {
  const index = items.findIndex(({ props }) => props.isUnread || props.isHighlighted || props.status === "draft" || props.isExpanded || props.defaultExpanded);
  return index < 0 ? items.length : index;
}

/**
 * An email conversation: the subject as a heading, its emails with a hairline between them, and a long run of older
 * ones folded into one quiet line. With an expansion prop the thread itself closes to one row, for a list of threads.
 * Put EmailMessage elements in it. For chat, WhatsApp and SMS use ChatThread; both can alternate in one timeline.
 */
export function EmailThread({ subject, meta, count, sender, avatarSrc, avatarShape, time, dateTime, isUnread: unread = false, children, visibleCount = 3, isExpanded, defaultExpanded, onExpandedChange, className, onClick, ref, ...props }: EmailThreadProps) {
  const t = useKitMessages();
  const id = useId();
  const headerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const focusRevealed = useRef(false);
  const items = flattenChildren(children).filter((child): child is Item => isValidElement(child));
  const keys = items.map((item) => String(item.key));
  const collapsible = Boolean(subject) && (isExpanded !== undefined || defaultExpanded !== undefined || onExpandedChange !== undefined);
  const expansion = useExpansion({ isExpanded, initial: defaultExpanded ?? true, openWhen: items.some(({ props: item }) => item.isHighlighted), onExpandedChange });
  const expanded = !collapsible || expansion.expanded;

  // The fold is remembered by its first visible email: one that was read, or a reply that arrives, never hides what is on screen.
  const [firstVisible, setFirstVisible] = useState<string>();
  const known = firstVisible === undefined ? -1 : keys.indexOf(firstVisible);
  const wanted = Math.min(known < 0 ? Math.max(0, items.length - visibleCount) : known, firstPinned(items));
  const folded = wanted < 2 ? 0 : wanted;
  if (items.length > 0 && keys[folded] !== firstVisible) setFirstVisible(keys[folded]);
  const showEarlier = () => {
    focusRevealed.current = true;
    setFirstVisible(keys[0]);
  };
  useEffect(() => {
    if (!focusRevealed.current) return;
    focusRevealed.current = false;
    listRef.current?.querySelector<HTMLElement>('[data-slot="email-toggle"]')?.focus();
  }, [folded]);

  const sent = items.filter(({ props: item }) => item.status !== "draft");
  const newest = sent.at(-1);
  const total = count ?? sent.length;
  const totalLabel = total === 1 ? t("1 message") : t("{count} messages", { count: total });
  const toggleFromSurface = (event: MouseEvent<HTMLElement>) => {
    onClick?.(event);
    if (collapsible && headerRef.current?.contains(event.target as Node) && isSurfaceClick(event)) expansion.toggle();
  };

  // A group, not a landmark: a list of threads would flood the landmarks, and subjects repeat.
  return <div role="group" {...props} ref={ref as Ref<HTMLDivElement>} onClick={toggleFromSurface} data-slot="email-thread" data-expanded={expanded || undefined} data-unread={unread || undefined} aria-label={props["aria-label"] ?? subject} className={cn("relative flex min-w-0 flex-col items-center", className)}>
    <div data-slot="email-thread-column" className="@container/email flex w-full max-w-3xl min-w-0 flex-col">
    {subject ? <EmailRow
      ref={headerRef}
      heading
      size={expanded ? "lg" : "sm"}
      title={subject}
      strong={unread}
      avatar={expanded ? undefined : { name: sender ?? subject, src: avatarSrc, shape: avatarShape }}
      className={cn("rounded-card px-4 outline-none", expanded ? "py-3" : "py-2.5", collapsible && "cursor-pointer transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none", collapsible && !expanded && "hover:bg-background-hover [@media(hover:hover)]:[&:hover]:bg-background-hover")}
      toggle={collapsible ? { expanded, onPress: expansion.toggle, controls: expansion.mounted ? `${id}-emails` : undefined } : undefined}
      before={unread && !expanded ? <span className="flex shrink-0"><span aria-hidden className="size-(--size-step-2) rounded-pill bg-primary forced-on" /><span className="sr-only">{t("Unread")}</span></span> : null}
      after={!expanded && total > 0 ? <Badge size="sm" className="tabular-nums"><span aria-hidden>{total}</span><span className="sr-only">{totalLabel}</span></Badge> : null}
      status={meta}
      time={!expanded && time ? <time dateTime={dateTime} className={unread ? "font-medium text-foreground" : undefined}>{time}</time> : null}
      actions={collapsible ? <Icon as={ChevronDown} tone="tertiary" className={cn("transition-transform duration-(--duration-fast) motion-reduce:transition-none", expanded && "rotate-180")} /> : null}
      second={expanded ? <span className="min-w-0 text-xs leading-5 text-foreground-tertiary">
        {total > 0 ? totalLabel : null}{total > 0 && time ? " · " : null}{time ? <time dateTime={dateTime}>{t("Last activity: {time}", { time })}</time> : null}
      </span> : <span dir="auto" className="min-w-0 truncate text-body leading-5 text-foreground-tertiary">{sender}</span>}
    /> : null}
    {!collapsible || expansion.mounted ? <div ref={listRef} id={`${id}-emails`} hidden={!expanded} data-slot="email-thread-messages" className={cn("flex min-w-0 flex-col", collapsible && "pb-6")}>
      {folded > 0 ? <div data-slot="email-thread-fold" className="flex items-center gap-3 px-4 py-1.5 before:h-px before:flex-1 before:bg-border-subtle after:h-px after:flex-1 after:bg-border-subtle">
        <Button variant="quiet" size="xs" onPress={showEarlier}>{t("{count} earlier messages", { count: folded })}</Button>
      </div> : null}
      {items.slice(folded).map((item, index, shown) => <div key={item.key} data-slot="email-thread-item" className="flex min-w-0 flex-col">
        {/* The hairline lines up with the subject and the avatars. The frame of a draft is its own separation. */}
        {index > 0 && item.props.status !== "draft" && shown[index - 1]!.props.status !== "draft" ? <div aria-hidden className="flex px-4 before:h-px before:flex-1 before:bg-border-subtle" /> : null}
        <EmailThreadContext.Provider value={{ isNewest: item === newest, subject }}>{item}</EmailThreadContext.Provider>
      </div>)}
    </div> : null}
    </div>
  </div>;
}

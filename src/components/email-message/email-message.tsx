"use client";

import { Check, ChevronDown, CircleAlert, Clock3, Ellipsis, Paperclip, PencilLine } from "lucide-react";
import { useContext, useEffect, useId, useRef, useState, type HTMLAttributes, type MouseEvent, type ReactElement, type ReactNode, type Ref } from "react";
import { useLocale } from "react-aria";
import { cn } from "../../lib/cn";
import { linkedText } from "../../lib/linked-text";
import { useKitMessages } from "../../providers/kit-messages";
import { AttachmentList } from "../attachment/attachment-list";
import type { AttachmentItem } from "../attachment/attachment-chip";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { DescriptionList } from "../description-list/description-list";
import { Icon } from "../icon/icon";
import { Tooltip } from "../tooltip/tooltip";
import type { AvatarShape } from "../avatar/avatar";
import { EMAIL_SUBJECT, EmailRow, EmailThreadContext, isSurfaceClick, useExpansion } from "./email-row";

/** `draft` is a prepared email that has not been sent. Leave the status out for a received email. */
export type EmailStatus = "draft" | "sending" | "sent" | "failed";

/** A person or mailbox an email went to. */
export interface EmailContact {
  /** Email address. Stands in for a missing name. */
  email: string;
  /** Name of the person or mailbox. */
  name?: string;
  /** The person reading: the summary says "me". */
  isMe?: boolean;
}

export interface EmailMessageProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Ref to the article. */
  ref?: Ref<HTMLElement>;
  /** Name of the sender, also for an email from the own team. */
  sender: string;
  /** Email address of the sender. */
  email?: string;
  /** Picture of the sender; initials without one. */
  avatarSrc?: string;
  /** `company` is a square with round corners. */
  avatarShape?: AvatarShape;
  /** Role beside the name, for example "Team". Text becomes a Badge. */
  senderLabel?: ReactNode;
  /** Recipients: the "to me, Anna" line sums them up, the details list them. */
  to?: readonly EmailContact[];
  /** Copy recipients; the summary always mentions them. */
  cc?: readonly EmailContact[];
  /** Blind copy recipients, for an email from the app. */
  bcc?: readonly EmailContact[];
  /** Heading of an email on its own. In an EmailThread it shows in the details only. */
  subject?: string;
  /** Own content for the recipient details, instead of the generated list. */
  details?: ReactNode;
  /** Date and time, formatted by the app. */
  time?: string;
  /** ISO timestamp for `time`. */
  dateTime?: string;
  /** Status beside the date, such as "Opened" or a button. Changes are announced. */
  meta?: ReactNode;
  /** Icon buttons at the end of the open header, such as reply and more. */
  actions?: ReactNode;
  /** Plain text body: line breaks stay and http(s) addresses become links. */
  text?: string;
  /** Body instead of `text`: sanitised HTML in `<Prose density="compact">`, a Skeleton or an error. */
  children?: ReactNode;
  /** The line shown while collapsed. @default the start of `text` */
  snippet?: string;
  /** Earlier correspondence behind a "…" button. Rendered on first opening. */
  quoted?: ReactNode;
  /** The quoted part opened or closed; load it here. */
  onQuotedExpandedChange?: (expanded: boolean) => void;
  /** Files for the Kit's cards, or one element that shows them. */
  attachments?: readonly AttachmentItem[] | ReactElement;
  /** Open a file from `attachments`. */
  onOpenAttachment?: (item: AttachmentItem) => void;
  /** Under the body: Reply and Forward, or Send and Edit on a draft. */
  footer?: ReactNode;
  /** Not read yet: a stronger name and a dot. Starts open in an EmailThread. */
  unread?: boolean;
  /** Where an email from the app is on its way. */
  status?: EmailStatus;
  /** Replaces "Not sent" on a draft. In a node, `<strong>` gets the brand color. */
  draftLabel?: ReactNode;
  /** Send a failed email again. */
  onRetry?: () => void;
  /** Open a draft for editing, by pressing its body. */
  onOpen?: () => void;
  /** Name of that action. @default "Edit draft" */
  openLabel?: string;
  /** Flash after a jump, and open when collapsed. The app clears it to replay. */
  highlighted?: boolean;
  /** Controlled open state. Any expansion prop, or an EmailThread, makes the email collapsible; a draft never is. */
  isExpanded?: boolean;
  /** Open at first. @default true; in an EmailThread only the newest and unread */
  defaultExpanded?: boolean;
  /** The email was opened or closed. */
  onExpandedChange?: (expanded: boolean) => void;
}

/** The reading size of an email. Rich text inside follows it. */
const READING = "text-reading [&_[data-slot=prose]]:text-reading";
/** Pictures shrink; text keeps a readable line; a wide table keeps its columns and scrolls. */
const CONTENT = "[&_img]:h-auto [&_img]:max-w-full [&_:is(p,ul,ol,blockquote)]:max-w-prose [&_[data-slot=prose]_table]:table-auto";

/** Full names and addresses as plain text, to read, select and copy. */
function Contacts({ people }: { people: readonly Partial<EmailContact>[] }) {
  return <span className="flex min-w-0 flex-col">{people.map(({ name, email }, index) => <span key={index} className="wrap-anywhere">
    {name ? <bdi>{name}</bdi> : null}{name && email ? " " : null}{email ? <bdi dir="ltr" className={name ? "text-foreground-tertiary" : undefined}>{name ? `<${email}>` : email}</bdi> : null}
  </span>)}</span>;
}

/** Takes focus only while there is something to scroll, so the keyboard reaches all of a wide table or a long list. */
function ScrollRegion({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const measure = () => setScrolls(element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, [children]);
  return <div {...props} ref={ref} tabIndex={scrolls ? 0 : undefined} className={cn("min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-ring", scrolls && "scrollbar-subtle", className)}>{children}</div>;
}

/** The body at full width, in the reading direction of its own text. Something wide in it, such as a table, scrolls. */
function EmailBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <ScrollRegion dir="auto" {...props} className={cn("flex flex-col gap-3 overflow-x-auto rounded-sm", READING, CONTENT, className)} />;
}

/**
 * One received, sent or prepared email in the reading layout people know from their inbox: full width, without a
 * bubble or a card. Use it for email; use ChatBubble for chat, WhatsApp and SMS. It shows an email. To send one, use
 * `renderEmail` from `@revido/kit/email`; to write one, use the editor with the `email` profile.
 * The Kit does not parse or sanitise email HTML: pass clean content as `children`.
 */
export function EmailMessage({
  sender, email, avatarSrc, avatarShape, senderLabel, to = [], cc = [], bcc = [], subject, details, time, dateTime, meta, actions,
  text, children, snippet, quoted, onQuotedExpandedChange, attachments, onOpenAttachment, footer, unread = false, status, draftLabel,
  onRetry, onOpen, openLabel, highlighted = false, isExpanded, defaultExpanded, onExpandedChange, className, onClick, ref, ...props
}: EmailMessageProps) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const thread = useContext(EmailThreadContext);
  const id = useId();
  const headerRef = useRef<HTMLDivElement>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [quotedOpen, setQuotedOpen] = useState(false);
  const draft = status === "draft";
  const collapsible = !draft && (thread !== null || isExpanded !== undefined || defaultExpanded !== undefined || onExpandedChange !== undefined);
  const expansion = useExpansion({ isExpanded, initial: defaultExpanded ?? (thread === null || thread.isNewest || unread || highlighted || draft), openWhen: highlighted, onExpandedChange });
  const expanded = !collapsible || expansion.expanded;
  const files = Array.isArray(attachments) ? attachments as readonly AttachmentItem[] : undefined;
  const hasFiles = files ? files.length > 0 : Boolean(attachments);
  const preview = snippet ?? text?.trim().replace(/\s+/g, " ").slice(0, 240);

  /** "me", "me, Lisa", "me and 4 more": the reader first, two names at most. */
  const summary = (people: readonly EmailContact[]) => {
    const names = [...people].sort((a, b) => Number(b.isMe ?? false) - Number(a.isMe ?? false)).map((person) => person.isMe ? t("me") : person.name || person.email);
    return names.length > 2 ? t("{name} and {count} more", { name: names[0]!, count: names.length - 1 }) : new Intl.ListFormat(locale, { type: "unit", style: "short" }).format(names);
  };
  const direct = to.length > 0 ? t("to {recipients}", { recipients: summary(to) }) : undefined;
  const copies = [cc.length > 0 ? t("cc {recipients}", { recipients: summary(cc) }) : undefined, bcc.length > 0 ? t("bcc {recipients}", { recipients: summary(bcc) }) : undefined].filter(Boolean).join(", ");
  const detailSubject = subject ?? thread?.subject;
  const detailItems = [
    { term: t("From"), details: <Contacts people={[{ name: sender, email }]} /> },
    ...([["To", to], ["Cc", cc], ["Bcc", bcc]] as const).filter(([, people]) => people.length > 0).map(([term, people]) => ({ term: t(term), details: <Contacts people={people} /> })),
    ...(time ? [{ term: t("Date"), details: time }] : []),
    ...(detailSubject ? [{ term: t("Subject"), details: detailSubject }] : []),
  ];

  const toggleFromSurface = (event: MouseEvent<HTMLElement>) => {
    onClick?.(event);
    if (!collapsible || !isSurfaceClick(event)) return;
    if (!expanded || headerRef.current?.contains(event.target as Node)) expansion.toggle();
  };
  const statusText = status === "sending" ? t("Sending…") : status === "sent" ? t("Sent") : status === "failed" ? t("Couldn't send") : undefined;
  const statusContent = draft ? <span data-slot="email-draft-label" className="flex min-w-0 items-center gap-1.5 text-foreground-secondary [&_strong]:font-semibold [&_strong]:text-primary-text">
    <Icon as={PencilLine} size="sm" tone="primary" />
    <span className="min-w-0">{draftLabel == null || typeof draftLabel === "string" ? <strong>{draftLabel ?? t("Not sent")}</strong> : draftLabel}</span>
  </span> : statusText ? <span data-slot="email-delivery" className={cn("flex items-center gap-1", status === "failed" && "font-medium text-destructive")}>
    <Icon as={status === "sending" ? Clock3 : status === "sent" ? Check : CircleAlert} size="sm" tone="inherit" />{statusText}
  </span> : null;

  return <article {...props} ref={ref} onClick={toggleFromSurface} data-slot="email-message" data-status={status} data-unread={unread || undefined} data-highlighted={highlighted || undefined} data-expanded={expanded || undefined}
    aria-label={props["aria-label"] ?? [draft ? t("Unsent email from {sender}", { sender }) : t("Email from {sender}", { sender }), draft ? undefined : time].filter(Boolean).join(", ")}
    className={cn(
      "@container/email relative flex min-w-0 flex-col rounded-card border border-transparent px-4 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
      expanded ? "gap-3 py-3.5" : "cursor-pointer py-2.5 transition-colors duration-(--duration-fast) ease-standard hover:bg-background-hover [@media(hover:hover)]:[&:hover]:bg-background-hover motion-reduce:transition-none",
      draft && "border-dashed border-primary bg-background-brand",
      highlighted && "chat-highlight",
      className,
    )}>
    {subject && !thread ? <h2 data-slot="email-subject" className={cn("m-0", EMAIL_SUBJECT, "wrap-anywhere")}>{subject}</h2> : null}
    <EmailRow
      ref={headerRef}
      className={collapsible ? "cursor-pointer" : undefined}
      avatar={{ name: sender, src: avatarSrc, shape: avatarShape }}
      title={sender}
      strong={unread}
      toggle={collapsible ? { expanded, onPress: expansion.toggle, controls: expansion.mounted ? `${id}-content` : undefined, describedBy: !expanded && preview ? `${id}-snippet` : undefined } : undefined}
      before={unread ? <span data-slot="email-unread" className="flex shrink-0"><span aria-hidden className="size-(--size-step-2) rounded-pill bg-primary" /><span className="sr-only">{t("Unread")}</span></span> : null}
      after={<>
        {senderLabel ? <span data-slot="email-sender-label" className="flex max-w-1/2 shrink-0 *:min-w-0">{typeof senderLabel === "string" ? <Badge size="sm" variant="outline">{senderLabel}</Badge> : senderLabel}</span> : null}
        {/* Takes what the name leaves over; with too little room it wraps to a second line, which is clipped. */}
        {email && expanded ? <span className="hidden h-(--size-step-5) min-w-0 flex-1 basis-0 flex-wrap overflow-hidden @md/email:flex"><span className="h-(--size-step-5)" /><bdi dir="ltr" data-slot="email-address" className={
          // direction-exception: an address always reads left to right, but stays next to the name
          "min-w-(--size-step-24) flex-1 basis-0 truncate text-body leading-5 text-foreground-tertiary rtl:text-right"
        }>{`<${email}>`}</bdi></span> : null}
      </>}
      status={statusContent || meta ? <>
        {statusContent}
        {status === "failed" && onRetry ? <Button variant="link" size="xs" onPress={onRetry}>{t("Retry")}</Button> : null}
        {meta}
      </> : null}
      time={draft ? null : <>
        {!expanded && hasFiles ? <Icon as={Paperclip} size="sm" tone="tertiary" label={t("Attachments")} /> : null}
        {time ? <time dateTime={dateTime} className={unread ? "font-medium text-foreground" : undefined}>{time}</time> : null}
      </>}
      actions={expanded ? actions : null}
      second={!expanded ? <span id={`${id}-snippet`} dir="auto" data-slot="email-snippet" className="min-w-0 truncate text-body leading-5 text-foreground-tertiary">{preview}</span>
        : direct || copies || details ? <button type="button" data-slot="email-recipients" aria-expanded={detailsOpen} aria-controls={detailsOpen ? `${id}-details` : undefined} onClick={() => setDetailsOpen(!detailsOpen)}
          className="flex min-w-0 max-w-full cursor-pointer items-center gap-1 rounded-sm text-xs leading-5 text-foreground-tertiary outline-none transition-colors duration-(--duration-fast) hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none [@media(hover:hover)]:[&:hover]:text-foreground">
          {direct ? <span className="min-w-0 truncate">{direct}{copies ? "," : null}</span> : null}
          {/* Keeps room of its own, so a copy is noticed also when a long recipient is cut off. */}
          {copies ? <span data-slot="email-copies" className={cn("truncate", direct && "min-w-(--size-step-12)")}>{direct ? " " : null}{copies}</span> : null}
          {!direct && !copies ? <span>{t("Show details")}</span> : null}
          <Icon as={ChevronDown} size="sm" tone="inherit" className={cn("shrink-0 transition-transform duration-(--duration-fast) motion-reduce:transition-none", detailsOpen && "rotate-180")} />
        </button> : null}
    />
    {!collapsible || expansion.mounted ? <div id={`${id}-content`} hidden={!expanded} data-slot="email-content" className="flex min-w-0 flex-col gap-4 @md/email:ps-[calc(var(--size-step-10)+var(--size-step-3-5))]">
      {detailsOpen ? <ScrollRegion id={`${id}-details`} data-slot="email-details" className="max-h-(--size-step-72) overflow-y-auto rounded-card border border-border-subtle bg-background-raised px-3 py-2.5">{details ?? <DescriptionList layout="inline" items={detailItems} />}</ScrollRegion> : null}
      {text !== undefined || children != null ? <div data-slot="email-body" onClick={draft && onOpen ? (event) => { if (isSurfaceClick(event)) onOpen(); } : undefined}
        className={cn("flex min-w-0 flex-col rounded-sm", draft && onOpen && "cursor-text has-[>button:focus-visible]:ring-2 has-[>button:focus-visible]:ring-ring")}>
        {draft && onOpen ? <button type="button" onClick={onOpen} className="sr-only start-0">{openLabel ?? t("Edit draft")}</button> : null}
        <EmailBody>
          {children ?? text!.replace(/\r\n?/g, "\n").trim().split(/\n[ \t]*\n\s*/).map((paragraph, index) => <p key={index} dir="auto" className="m-0 whitespace-pre-wrap wrap-anywhere">{linkedText(paragraph)}</p>)}
        </EmailBody>
      </div> : null}
      {quoted != null ? <div data-slot="email-quoted" className="flex min-w-0 flex-col items-start gap-3">
        <Tooltip content={quotedOpen ? t("Hide quoted text") : t("Show quoted text")}>
          <Button variant="secondary" size="xs" aria-expanded={quotedOpen} aria-label={quotedOpen ? t("Hide quoted text") : t("Show quoted text")} className="h-(--size-step-4) px-2"
            onPress={() => { setQuotedOpen(!quotedOpen); onQuotedExpandedChange?.(!quotedOpen); }}><Icon as={Ellipsis} size="sm" /></Button>
        </Tooltip>
        {quotedOpen ? <EmailBody className="max-w-full border-s-2 border-border ps-3 text-foreground-secondary">{quoted}</EmailBody> : null}
      </div> : null}
      {hasFiles ? files ? <AttachmentList variant="card" items={files} onOpen={onOpenAttachment} /> : <div data-slot="email-attachments" className="min-w-0">{attachments as ReactElement}</div> : null}
      {footer ? <div data-slot="email-footer" className="flex min-w-0 flex-wrap items-center gap-2">{footer}</div> : null}
    </div> : null}
  </article>;
}

"use client";

import { Ellipsis, Forward, Reply, ReplyAll } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { defineExamples } from "../../lib/examples";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { ChatBubble, ChatDaySeparator, ChatMessageGroup } from "../chat/chat";
import { Icon } from "../icon/icon";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { Notice } from "../notice/notice";
import { Prose } from "../prose/prose";
import { Skeleton } from "../skeleton/skeleton";
import { Tooltip } from "../tooltip/tooltip";
import { EmailMessage } from "./email-message";
import { EmailThread } from "./email-thread";

const mark = { name: "Mark de Boer", email: "mark@deboer-interiors.example" };
const anna = { name: "Anna Visser", email: "anna@noordlicht.example" };
const support = { name: "Noordlicht Support", email: "support@noordlicht.example", isMe: true };

function HeaderActions({ name, all }: { name: string; all?: boolean }) {
  return <>
    <Tooltip content="Reply"><Button variant="quiet" size="icon-sm" aria-label={`Reply to ${name}`}><Icon as={Reply} tone="inherit" className="rtl:-scale-x-100" /></Button></Tooltip>
    {all ? <Tooltip content="Reply all"><Button variant="quiet" size="icon-sm" aria-label="Reply to all"><Icon as={ReplyAll} tone="inherit" className="rtl:-scale-x-100" /></Button></Tooltip> : null}
    <MenuTrigger>
      <Button variant="quiet" size="icon-sm" aria-label="More actions"><Icon as={Ellipsis} tone="inherit" /></Button>
      <Menu><MenuItem>Mark as unread</MenuItem><MenuItem>Print</MenuItem></Menu>
    </MenuTrigger>
  </>;
}

function ReplyActions() {
  return <>
    <Button variant="outline"><Icon as={Reply} className="rtl:-scale-x-100" />Reply</Button>
    <Button variant="outline"><Icon as={ReplyAll} className="rtl:-scale-x-100" />Reply all</Button>
    <Button variant="outline"><Icon as={Forward} className="rtl:-scale-x-100" />Forward</Button>
  </>;
}

function LateDeliveryThread() {
  return <EmailThread subject="Order 48213: delivery is a week late" meta={<Badge size="sm">Support</Badge>} time="Today, 09:12" dateTime="2026-10-21T09:12+02:00">
    <EmailMessage sender={mark.name} email={mark.email} to={[support]} time="Mon 12 Oct" dateTime="2026-10-12T10:02+02:00" text="Hi, could you confirm the delivery date for order 48213? We have the fitters booked." actions={<HeaderActions name={mark.name} />} />
    <EmailMessage sender={anna.name} email={anna.email} senderLabel="Team" to={[mark]} time="Mon 12 Oct" dateTime="2026-10-12T14:20+02:00" text="Hi Mark, your order is planned for Wednesday 14 October, between 08:00 and 12:00." actions={<HeaderActions name={anna.name} />} />
    <EmailMessage sender={mark.name} email={mark.email} to={[support]} time="Wed 14 Oct" dateTime="2026-10-14T13:41+02:00" text="It is 13:40 and nothing has arrived yet. Is the driver still coming today?" actions={<HeaderActions name={mark.name} />} />
    <EmailMessage sender={anna.name} email={anna.email} senderLabel="Team" to={[mark]} time="Wed 14 Oct" dateTime="2026-10-14T15:05+02:00" text="I am sorry, Mark. The carrier missed the truck this morning. I am finding out what they can do." actions={<HeaderActions name={anna.name} />} />
    <EmailMessage sender={anna.name} email={anna.email} senderLabel="Team" to={[mark]} cc={[{ name: "Planning", email: "planning@noordlicht.example" }]} time="Yesterday" dateTime="2026-10-20T16:48+02:00" text="Good news: the new delivery is confirmed for Friday. The details are in the attached confirmation." attachments={[{ id: "confirmation", name: "Delivery confirmation 48213.pdf", type: "application/pdf", size: 184_320 }]} onOpenAttachment={() => {}} actions={<HeaderActions all name={anna.name} />} />
    <EmailMessage
      isUnread
      sender={mark.name}
      email={mark.email}
      to={[support, anna]}
      cc={[{ name: "Tom Bakker", email: "tom@deboer-interiors.example" }]}
      time="Today, 09:12"
      dateTime="2026-10-21T09:12+02:00"
      actions={<HeaderActions all name={mark.name} />}
      text={"Hi Anna,\n\nThanks for sorting this out. Friday works, but only before noon: the fitters start at 12:30 and they need the worktop on site.\n\nCould the driver call me half an hour before arrival? The loading bay is at the back, see https://deboer-interiors.example/directions for the route.\n\nKind regards,\nMark de Boer\nDe Boer Interiors"}
      attachments={[{ id: "bay", name: "Loading bay.pdf", type: "application/pdf", size: 96_256 }, { id: "slots", name: "Fitter schedule.xlsx", type: "application/vnd.ms-excel", size: 24_576 }]}
      onOpenAttachment={() => {}}
      quoted={<><p>On Tue 20 Oct 2026 at 16:48, Anna Visser wrote:</p><p>Good news: the new delivery is confirmed for Friday. The details are in the attached confirmation.</p></>}
      footer={<ReplyActions />}
    />
  </EmailThread>;
}

const ORDER_LINES = [
  ["NL-2201-OAK", "Solid oak worktop, oiled, 260 × 62 cm", "2", "€ 418.00", "€ 836.00", "Rotterdam", "23 Oct 2026"],
  ["NL-1180-BLK", "Undermount sink, matt black", "1", "€ 249.00", "€ 249.00", "Rotterdam", "23 Oct 2026"],
  ["NL-0907-STL", "Brushed steel handles, 128 mm", "24", "€ 6.50", "€ 156.00", "Utrecht", "28 Oct 2026"],
];
const cells = (tag: "th" | "td", values: readonly string[]) => `<tr>${values.map((value) => `<${tag} style="white-space:nowrap">${value}</${tag}>`).join("")}</tr>`;
/** Stands in for HTML that the app has sanitised. */
const orderHtml = `<p>Dear customer,</p><p>Your order has been split into two shipments. The worktops and the sink leave our warehouse first; the handles follow from Utrecht.</p>
<table><thead>${cells("th", ["Article", "Description", "Qty", "Price", "Total", "Ships from", "Expected"])}</thead><tbody>${ORDER_LINES.map((line) => cells("td", line)).join("")}</tbody></table>
<p>You can follow both shipments in <a href="https://noordlicht.example/orders/48213">your account</a>.</p>`;

function OrderEmail() {
  return <EmailMessage subject="Your order 48213 ships in two parts" sender="Noordlicht Orders" email="orders@noordlicht.example" to={[mark]} time="19 Oct 2026, 11:30" dateTime="2026-10-19T11:30+02:00" meta={<Badge size="sm" tone="success">Opened</Badge>} actions={<HeaderActions name="Noordlicht Orders" />}>
    <Prose density="compact" dangerouslySetInnerHTML={{ __html: orderHtml }} />
  </EmailMessage>;
}

/** The app loads a body when its email opens; the frame stays where it is. */
function LoadedBody({ outcome, children }: { outcome: "text" | "error"; children: ReactNode }) {
  const [state, setState] = useState<"loading" | "text" | "error">("loading");
  useEffect(() => {
    if (state !== "loading") return;
    const timer = setTimeout(() => setState(outcome), 900);
    return () => clearTimeout(timer);
  }, [state, outcome]);
  if (state === "loading") return <div role="status" aria-label="Loading email" className="flex max-w-prose flex-col gap-3"><Skeleton className="h-(--size-step-4)" /><Skeleton className="h-(--size-step-4)" /><Skeleton className="h-(--size-step-4) w-3/5" /></div>;
  if (state === "error") return <Notice tone="danger" action={{ label: "Try again", onPress: () => setState("loading") }} actionLayout="separate">This email could not be loaded.</Notice>;
  return children;
}

function ThreadList() {
  return <div className="flex justify-center"><div className="flex w-full max-w-3xl min-w-0 flex-col divide-y divide-border-subtle">
    <EmailThread subject="Order 48213: delivery is a week late" count={6} sender={mark.name} time="09:12" isUnread defaultExpanded={false}>
      <EmailMessage sender={anna.name} email={anna.email} senderLabel="Team" to={[mark]} time="Yesterday" snippet="Good news: the new delivery is confirmed for Friday."><LoadedBody outcome="error">{null}</LoadedBody></EmailMessage>
      <EmailMessage sender={mark.name} email={mark.email} to={[support]} time="Today, 09:12"><LoadedBody outcome="text"><p>Friday works, but only before noon.</p></LoadedBody></EmailMessage>
    </EmailThread>
    <EmailThread subject="Quote for the Utrecht showroom" count={3} sender="Sofia Martins" time="Yesterday" meta={<Badge size="sm" tone="warning">Waiting for reply</Badge>} defaultExpanded={false}>
      <EmailMessage sender="Sofia Martins" email="sofia@studio-martins.example" to={[support]} time="Yesterday, 17:20" text="Could you send the quote again with the revised quantities?" />
    </EmailThread>
    <EmailThread subject="Invoice 2026-0418" count={1} sender="Noordlicht Finance" time="16 Oct" meta={<Badge size="sm" tone="danger">Bounced</Badge>} defaultExpanded={false}>
      <EmailMessage sender="Noordlicht Finance" email="finance@noordlicht.example" to={[mark]} time="16 Oct 2026, 08:00" text="Please find your invoice attached." />
    </EmailThread>
  </div></div>;
}

function SendingStates() {
  const [status, setStatus] = useState<"failed" | "sending" | "sent">("failed");
  useEffect(() => {
    if (status !== "sending") return;
    const timer = setTimeout(() => setStatus("sent"), 1200);
    return () => clearTimeout(timer);
  }, [status]);
  return <div className="flex min-w-0 flex-col gap-2">
    <EmailMessage status={status} onRetry={() => setStatus("sending")} sender={anna.name} email={anna.email} to={[mark]} time="09:40" text="Hi Mark, the driver will call you half an hour before arrival." />
    <EmailMessage status="sending" sender={anna.name} email={anna.email} to={[mark]} time="09:41" text="I have added the loading bay to the delivery note." />
    <EmailMessage
      status="draft"
      sender={anna.name}
      email={anna.email}
      to={[mark]}
      draftLabel={<><strong>Reply ready</strong> · not sent yet</>}
      onOpen={() => {}}
      text={"Hi Mark,\n\nThe delivery is now planned for Friday between 09:00 and 11:00, so before your fitters start."}
      footer={<><Button>Send</Button><Button variant="outline">Edit</Button></>}
    />
  </div>;
}

function MixedTimeline() {
  return <div className="flex min-w-0 flex-col gap-4">
    <ChatDaySeparator>Today</ChatDaySeparator>
    <div className="px-4"><ChatMessageGroup direction="in" sender={mark.name}>
      <ChatBubble messageId="chat-1" sender={mark.name} time="08:58" direction="in" text="Morning! Did you see my email about Friday?" />
    </ChatMessageGroup></div>
    <EmailMessage subject="Friday, before noon please" sender={mark.name} email={mark.email} to={[support]} time="09:12" dateTime="2026-10-21T09:12+02:00" text={"Hi Anna,\n\nFriday works, but only before noon: the fitters start at 12:30 and they need the worktop on site."} actions={<HeaderActions name={mark.name} />} />
    <div className="px-4"><ChatMessageGroup direction="out" sender={anna.name}>
      <ChatBubble messageId="chat-2" sender={anna.name} time="09:20" direction="out" status="read" text="Got it. The driver comes between 09:00 and 11:00." />
    </ChatMessageGroup></div>
  </div>;
}

export const { meta, examples } = defineExamples(
  {
    component: "EmailMessage",
    category: "data-display",
    status: "beta",
    description: "An email someone received or sent, in the reading layout of an inbox, alone or in an EmailThread.",
    whenToUse: [
      "Show received, sent or prepared email in a record, an inbox or a customer timeline.",
      "EmailThread for a conversation with one subject, or a list of threads that open in place.",
    ],
    whenNotToUse: [
      "Chat, WhatsApp and SMS: use ChatBubble in a ChatThread.",
      "Sending email: use renderEmail from @revido/kit/email. Writing one: use the editor with the email profile.",
    ],
    keyboard: [
      "Tab reaches the sender or subject, the recipients, the actions, links and files",
      "Enter or Space on the sender or subject opens or closes the email or thread",
      "Enter or Space on the recipients shows the details",
    ],
    tokens: ["foreground", "foreground-tertiary", "border-subtle", "background-hover", "background-brand", "primary"],
    subcomponents: ["EmailThread"],
    subcomponentPreviews: { EmailThread: "List of threads" },
    related: ["ChatBubble", "ChatThread", "MessagePreview", "AttachmentList", "DescriptionList"],
    preview: () => <div className="w-full max-w-sm"><EmailMessage sender={mark.name} email={mark.email} to={[support]} time="09:12" text="Friday works, but only before noon: the fitters start at 12:30." /></div>,
    controls: {
      isUnread: { type: "boolean", default: false },
      status: { type: "select", options: ["none", "draft", "sending", "sent", "failed"], default: "none" },
    },
    playground: ({ isUnread, status }) => <EmailMessage isUnread={isUnread} status={status === "none" ? undefined : status as "draft"} sender={mark.name} email={mark.email} to={[support, anna]} time="Today, 09:12" text={"Hi Anna,\n\nFriday works, but only before noon."} actions={<HeaderActions name={mark.name} />} />,
    playgroundCode: ({ isUnread, status }) => `<EmailMessage${isUnread ? " isUnread" : ""}${status === "none" ? "" : ` status="${status}"`} sender="Mark de Boer" email="mark@trailhead.example" to={[{ name: "Support", email: "support@trailhead.example", isMe: true }]} time="Today, 09:12" text={email.text} />`,
  },
  [
    {
      name: "Thread",
      description: "The newest and unread emails are open, the others are one row each, and older ones fold into one line.",
      render: () => <LateDeliveryThread />,
      code: `<EmailThread subject="Delivery is late" time="Today, 09:12">
  <EmailMessage sender="Anna Visser" senderLabel="Team" email="anna@trailhead.example" time="Yesterday" text="The new delivery is confirmed for Friday." />
  <EmailMessage isUnread sender="Mark de Boer" email="mark@trailhead.example"
    to={[{ email: "support@trailhead.example", isMe: true }]} cc={[{ email: "tom@trailhead.example", name: "Tom" }]}
    time="Today, 09:12" text="Friday works, but only before noon." />
</EmailThread>`,
    },
    {
      name: "HTML with a wide table",
      description: "An email on its own, with its subject. Pass HTML you have sanitised in Prose; a wide table scrolls inside the email.",
      render: () => <OrderEmail />,
      code: `<EmailMessage subject={email.subject} sender={email.from.name} email={email.from.email} to={email.to} time={formatDate(email.sentAt)} dateTime={email.sentAt} meta={<Badge size="sm" tone="success">Opened</Badge>}>
  <Prose density="compact" dangerouslySetInnerHTML={{ __html: email.sanitizedHtml }} />
</EmailMessage>`,
    },
    {
      name: "List of threads",
      description: "Each thread is one row and opens in place. The content is rendered on first opening, so a component in it can load the body and show a skeleton or an error.",
      render: () => <ThreadList />,
      code: `<EmailThread subject={thread.subject} count={thread.count} sender={thread.lastSender} time={thread.lastTime} isUnread={thread.unread} meta={<Badge size="sm" tone="danger">Bounced</Badge>} defaultExpanded={false}>
  {thread.emails.map((email) => (
    <EmailMessage key={email.id} sender={email.sender} time={email.time} snippet={email.snippet} isUnread={email.unread}
      quoted={email.hasQuote ? <EmailQuote id={email.id} /> : undefined}>
      <EmailBody id={email.id} />
    </EmailMessage>
  ))}
</EmailThread>`,
    },
    {
      name: "Sending and drafts",
      description: "Failed with a retry, sending, and a prepared email that has not been sent. Press the text of the draft to edit it.",
      render: () => <SendingStates />,
      code: `<EmailMessage status="failed" onRetry={retry} sender="Anna Visser" time="09:40" text="The driver will call you." />
<EmailMessage status="draft" sender="Anna Visser" text={draft.text} onOpen={edit} footer={<><Button onPress={send}>Send</Button><Button variant="outline" onPress={edit}>Edit</Button></>} />`,
    },
    {
      name: "Email and chat in one timeline",
      description: "The bubble is a chat message, the full-width layout is an email.",
      render: () => <MixedTimeline />,
      code: `<ChatMessageGroup direction="in" sender="Mark de Boer">
  <ChatBubble messageId="1" sender="Mark de Boer" time="08:58" direction="in" text="Did you see my email?" />
</ChatMessageGroup>
<EmailMessage subject="Friday, before noon please" sender="Mark de Boer" email="mark@trailhead.example" time="09:12" text="Friday works, but only before noon." />`,
    },
  ],
);

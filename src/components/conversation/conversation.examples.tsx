"use client";

import { Copy, RotateCcw } from "lucide-react";
import { useRef } from "react";
import { EditorComposer } from "../../editor/composer";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { DataTable, createDataTableColumnHelper } from "../data-table/data-table";
import { InlineRichText } from "../inline-rich-text/inline-rich-text";
import { Message, MessageMark } from "../message/message";
import { Prose } from "../prose/prose";
import { TypingIndicator } from "../typing-indicator/typing-indicator";
import { WorkSteps } from "../work-steps/work-steps";
import { Conversation } from "./conversation";
import { ConversationOutlineButton } from "./conversation-outline";

interface RiskRow { id: string; project: string; health: string; risk: string; owner: string }
const RISKS: RiskRow[] = [
  { id: "willow", project: "[WIL-APP](https://portal.example/dash/projects/WIL-APP)", health: "**on track**", risk: "No Product Owner on module M6", owner: "Project owner" },
  { id: "rev", project: "[REV-RPE](https://portal.example/dash/projects/REV-RPE)", health: "not reported", risk: "All 5 modules have no assignee", owner: "Owner to assign modules" },
  { id: "lmn", project: "[LMN-PTL](https://portal.example/dash/projects/LMN-PTL)", health: "not reported", risk: "2 features belong to no module", owner: "Product Owner" },
];
const helper = createDataTableColumnHelper<RiskRow>();
// Model-written links stay in-app only when they point at the app's own origin; everything else keeps its URL.
const inAppHref = (url: string) => { const target = new URL(url); return target.origin === "https://portal.example" ? `${target.pathname}${target.search}${target.hash}` : undefined; };
const cell = (info: { getValue: () => unknown }) => <InlineRichText resolveHref={inAppHref}>{String(info.getValue() ?? "")}</InlineRichText>;
const RISK_COLUMNS = helper.columns([
  helper.accessor("project", { header: "Project", cell }),
  helper.accessor("health", { header: "Health", cell }),
  helper.accessor("risk", { header: "Key risk", cell }),
  helper.accessor("owner", { header: "Next owner", cell }),
]);
const OUTLINE_QUESTIONS = [
  { id: "outline-scope", text: "What changed in the project scope?" },
  { id: "outline-risk", text: "Which risks need my attention?" },
  { id: "outline-next", text: "What should we do next?" },
] as const;
const OUTLINE_ITEMS = OUTLINE_QUESTIONS.map(({ id, text }) => ({ targetId: id, label: text }));

function PanelOutlineScene() {
  const logRef = useRef<HTMLDivElement>(null);
  return <div className="dark flex h-(--size-step-80) w-(--size-step-80) max-w-full flex-col rounded-dialog border border-border-subtle bg-background text-foreground shadow-dialog"><header className="flex justify-end border-b border-border-subtle p-2"><ConversationOutlineButton items={OUTLINE_ITEMS} scrollContainer={logRef} /></header><Conversation logRef={logRef} width="full" density="compact" footer={<EditorComposer aria-label="Ask the assistant" size="compact" sendAction={{ label: "Send", onPress: () => {} }} />} outline={OUTLINE_ITEMS}>
    {OUTLINE_QUESTIONS.map((question) => <Message key={question.id} id={question.id} from="user">{question.text}</Message>)}
  </Conversation></div>;
}

const Reply = () => (
  <Message
    from="assistant"
    author="Assistant"
    sentAt="2026-11-11T09:53:00Z"
    now={new Date("2026-11-11T12:00:00Z")}
    timeZone="UTC"
    actions={<>
      <Button variant="ghost" size="icon-sm" aria-label="Copy"><Copy aria-hidden /></Button>
      <Button variant="ghost" size="icon-sm" aria-label="Retry"><RotateCcw aria-hidden /></Button>
    </>}
  >
    <WorkSteps state="finished" durationMs={224_000} steps={[{ label: "Listed 10 projects and 10 deals", status: "done" }, { label: "Read each project", status: "done" }, { label: "Read 3 open deals", status: "done" }]} />
    <Prose density="compact">
      <h2>Agency owner brief</h2>
      <p><strong>Coverage:</strong> 10 of 10 projects read in full. Receivables are <strong>unavailable</strong>: no accounting connection.</p>
      <h3>Delivery risk and next owner</h3>
    </Prose>
    <DataTable aria-label="Delivery risk and next owner" data={RISKS} columns={RISK_COLUMNS} />
    <Prose density="compact">
      <p>One of ten projects reports a health status. Three decisions need you this week.</p>
    </Prose>
  </Message>
);

export const { meta, examples } = defineExamples(
  {
    component: "Conversation",
    subcomponents: ["ConversationOutline", "ConversationOutlineMenu", "ConversationOutlineButton"],
    category: "data-display",
    status: "beta",
    description: "A scrolling live log that keeps the newest message in view while the reader is at the bottom.",
    whenToUse: ["Show the messages of one conversation in order, newest last.", "Keep streamed replies visible without moving a reader who has scrolled up."],
    whenNotToUse: ["Use ConversationEmpty before a thread has messages.", "Use Timeline for dated activity that is not a conversation."],
    keyboard: ["Tab — focus the log, then scroll with the arrow keys", "Tab — focus outline lines; Enter / Space — jump to a user message; Escape — close the outline list", "Enter / Space — jump to latest when the button has focus"],
    tokens: ["conversation-width", "background", "shadow-popover", "radius-pill", "border-graphic", "primary", "popover"],
    related: ["Message", "TypingIndicator", "WorkSteps", "ConversationEmpty", "Prose", "InlineRichText"],
    preview: () => <div className="flex h-(--size-step-40) flex-col"><Conversation width="full" density="compact">
      <Message from="user">What changed in the project?</Message>
      <Message from="assistant" author="Assistant">The timeline moved one week and the review is booked.</Message>
    </Conversation></div>,
    controls: {
      width: { type: "select", options: ["readable", "full"], default: "readable" },
      density: { type: "select", options: ["default", "compact"], default: "default" },
      isBusy: { type: "boolean", default: false },
    },
    playground: ({ width, density, isBusy }) => <div className="flex h-(--size-step-64) flex-col"><Conversation width={width as "readable" | "full"} density={density as "default" | "compact"} isBusy={isBusy}>
      <Message from="user">Can you summarize the project?</Message>
      <Message from="assistant" author="Assistant">The team completed the review and is preparing the next milestone.</Message>
      {isBusy ? <TypingIndicator /> : null}
    </Conversation></div>,
  },
  [
    {
      name: "Assistant reply with a table",
      description: "A full reply: finished work steps, prose, a table with linked records, and quiet actions.",
      render: () => <div className="flex h-(--size-step-128) flex-col"><Conversation footer={<EditorComposer aria-label="Ask the assistant" size="compact" sendAction={{ label: "Send", onPress: () => {} }} />}>
        <Message from="user" sentAt="2026-11-11T09:49:00Z" now={new Date("2026-11-11T12:00:00Z")} timeZone="UTC">Which email can access the Portal?</Message>
        <Message from="assistant" author="Assistant" identity="inline" avatar={<MessageMark tone="brand" inline />}><Prose density="compact"><p>Sign in as <a href="mailto:admin@trailhead.example">admin@trailhead.example</a>.</p></Prose></Message>
        <Message from="user" sentAt="2026-11-11T09:49:00Z" now={new Date("2026-11-11T12:00:00Z")} timeZone="UTC">Prepare a cited owner brief across every project and deal I can access.</Message>
        <Reply />
      </Conversation></div>,
      code: `<Conversation>
  <Message from="user" sentAt={sentAt}>Prepare a cited owner brief.</Message>
  <Message from="assistant" author="Assistant" sentAt={repliedAt} actions={<Button variant="ghost" size="icon-sm" aria-label="Copy"><Copy aria-hidden /></Button>}>
    <WorkSteps state="finished" durationMs={224000} steps={steps} />
    <Prose density="compact"><p>One of ten projects reports a health status.</p></Prose>
    <DataTable aria-label="Delivery risk and next owner" data={rows} columns={columns} />
  </Message>
</Conversation>`,
    },
    {
      name: "While a reply is running",
      description: "The log is busy; the running work steps report what the assistant is doing.",
      render: () => <div className="flex h-(--size-step-64) flex-col"><Conversation isBusy>
        <Message from="user">Which deals need me this week?</Message>
        <Message from="assistant" author="Assistant" identity="inline" avatar={<MessageMark tone="brand" inline busy />} status="streaming">
          <WorkSteps state="running" startedAt={Date.now() - 4000} steps={[{ label: "Listed 10 deals", status: "done" }, { label: "Reading 3 open deals", status: "running" }]} />
        </Message>
      </Conversation></div>,
      code: `<Conversation isBusy>
  <Message from="user">Which deals need me this week?</Message>
  <Message from="assistant" author="Assistant" status="streaming">
    <WorkSteps state="running" startedAt={startedAt} steps={steps} />
  </Message>
</Conversation>`,
    },
    {
      name: "With an outline",
      description: "The lines stay at the top end of the conversation and reveal the user's questions on hover. Lines use the `border-graphic` token (3:1 on the page surface) so they stay visible at rest; the current line is wider and brand-coloured.",
      render: () => <div className="flex h-(--size-step-64) flex-col"><Conversation outline={OUTLINE_ITEMS}>
        <Message id={OUTLINE_QUESTIONS[0].id} from="user">{OUTLINE_QUESTIONS[0].text}</Message>
        <Message from="assistant" author="Assistant">The review moved to Friday, and the team added an accessibility check before release.</Message>
        <Message id={OUTLINE_QUESTIONS[1].id} from="user">{OUTLINE_QUESTIONS[1].text}</Message>
        <Message from="assistant" author="Assistant">The supplier handoff is waiting on a final document. The team has a fallback ready.</Message>
        <Message id={OUTLINE_QUESTIONS[2].id} from="user">{OUTLINE_QUESTIONS[2].text}</Message>
        <Message from="assistant" author="Assistant">Confirm the handoff owner, then review the updated schedule with the client.</Message>
      </Conversation></div>,
      code: `<Conversation outline={[{ targetId: "scope", label: "What changed?" }, { targetId: "next", label: "What next?" }]}>
  <Message id="scope" from="user">What changed?</Message>
  <Message from="assistant">The review moved to Friday.</Message>
  <Message id="next" from="user">What next?</Message>
</Conversation>`,
    },
    {
      name: "Side panel",
      description: "Full-width messages and compact spacing inside a narrow panel.",
      render: () => <PanelOutlineScene />,
      code: `<Conversation width="full" density="compact">
  <Message from="user">Any blockers?</Message>
  <Message from="assistant" author="Assistant" avatar={null}>Waiting on one document from the client.</Message>
</Conversation>`,
    },
    {
      name: "Scrolled up",
      description: "Scroll the log upward to reveal the jump button, then return to the latest message.",
      render: () => <div className="flex h-(--size-step-64) flex-col"><Conversation>{Array.from({ length: 12 }, (_, index) => <Message key={index} from={index % 2 ? "assistant" : "user"} author={index % 2 ? "Assistant" : undefined}>Message {index + 1}</Message>)}</Conversation></div>,
      code: `<div className="flex h-(--size-step-64) flex-col"><Conversation>{messages.map((message) => <Message key={message.id} from={message.from}>{message.text}</Message>)}</Conversation></div>`,
    },
  ],
);

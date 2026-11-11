"use client";

import { Copy, RotateCcw } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Message } from "./message";

export const { meta, examples } = defineExamples(
  {
    component: "Message",
    category: "data-display",
    status: "beta",
    description: "One turn of a conversation, with a full-width assistant reply or a quiet user bubble.",
    whenToUse: ["Show a user turn or assistant reply in a conversation transcript.", "Keep an assistant's status, origin, time and actions attached to its reply."],
    whenNotToUse: ["Before the first words of a reply, use TypingIndicator.", "For a standalone notice outside a conversation, use Callout."],
    keyboard: ["Tab — focus supplied actions.", "Enter or Space — activate a focused action."],
    tokens: ["muted", "secondary", "foreground-tertiary", "warning", "radius-card", "radius-pill"],
    related: ["Conversation", "Prose", "TypingIndicator", "WorkSteps", "Avatar"],
    subcomponents: ["MessageMark"],
    preview: () => <Message from="assistant"><p>I found three matching records.</p></Message>,
    controls: {
      from: { type: "select", options: ["assistant", "user"], default: "assistant" },
      status: { type: "select", options: ["complete", "streaming", "cancelled", "failed"], default: "complete" },
    },
    playground: ({ from, status }) => <Message from={from as "assistant" | "user"} status={status as "complete" | "streaming" | "cancelled" | "failed"}><p>I found three matching records.</p></Message>,
  },
  [
    {
      name: "Assistant and user",
      description: "The user speaks in a right-aligned bubble; the assistant reads across the available width.",
      render: () => <div className="flex flex-col gap-4"><Message from="user"><p>Find the open invoices.</p></Message><Message from="assistant"><p>I found three open invoices.</p></Message></div>,
      code: `<Message from="user"><p>Find the open invoices.</p></Message>
<Message from="assistant"><p>I found three open invoices.</p></Message>`,
    },
    {
      name: "Continued replies",
      description: "A follow-up keeps the leading column but hides the repeated mark and name visually.",
      render: () => <div className="flex flex-col gap-4"><Message from="assistant"><p>Here is the summary.</p></Message><Message from="assistant" continued><p>The oldest item is due tomorrow.</p></Message></div>,
      code: `<Message from="assistant"><p>Here is the summary.</p></Message>
<Message from="assistant" continued><p>The oldest item is due tomorrow.</p></Message>`,
    },
    {
      name: "States",
      description: "Streaming marks the reply busy; cancelled and failed replies explain what happened.",
      render: () => <div className="flex flex-col gap-4"><Message from="assistant" status="streaming"><p>Checking the records…</p></Message><Message from="assistant" status="cancelled"><p>Two records were found.</p></Message><Message from="assistant" status="failed"><p>The search started.</p></Message></div>,
      code: `<Message from="assistant" status="streaming"><p>Checking the records…</p></Message>
<Message from="assistant" status="cancelled"><p>Two records were found.</p></Message>
<Message from="assistant" status="failed"><p>The search started.</p></Message>`,
    },
    {
      name: "With actions",
      description: "Quiet actions appear beneath an assistant reply and have accessible button names.",
      render: () => <Message from="assistant" actions={<><Button variant="ghost" size="icon-sm" aria-label="Copy" onPress={() => {}}><Copy /></Button><Button variant="ghost" size="icon-sm" aria-label="Retry" onPress={() => {}}><RotateCcw /></Button></>}><p>I found three matching records.</p></Message>,
      code: `<Message from="assistant" actions={<><Button variant="ghost" size="icon-sm" aria-label="Copy" onPress={copy}><Copy /></Button><Button variant="ghost" size="icon-sm" aria-label="Retry" onPress={retry}><RotateCcw /></Button></>}><p>I found three matching records.</p></Message>`,
    },
    {
      name: "From another surface",
      description: "The origin stays with the message when a conversation continues across surfaces.",
      render: () => <Message from="assistant" origin="From Slack"><p>The request was shared here.</p></Message>,
      code: `<Message from="assistant" origin="From Slack"><p>The request was shared here.</p></Message>`,
    },
  ],
);

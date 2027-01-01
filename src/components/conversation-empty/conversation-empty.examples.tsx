"use client";

import { defineExamples } from "../../lib/examples";
import { EditorComposer } from "../../editor/composer";
import { Conversation } from "../conversation/conversation";
import { ConversationEmpty, type ConversationSuggestion } from "./conversation-empty";

const suggestions: readonly ConversationSuggestion[] = [
  { label: "Summarize my projects" },
  { label: "Find a client", icon: "search" },
  { label: "Prepare for a meeting" },
];

export const { meta, examples } = defineExamples(
  {
    component: "ConversationEmpty",
    category: "feedback",
    status: "beta",
    description: "A greeting and optional starter prompts before a conversation has messages.",
    whenToUse: ["Welcome someone at the start of a conversation.", "Offer a few concrete prompts to help them begin."],
    whenNotToUse: ["An empty list or search result uses EmptyState.", "A thread with messages uses Conversation."],
    keyboard: ["Tab — focus each starter prompt", "Enter / Space — choose a prompt"],
    tokens: ["foreground-tertiary", "foreground-secondary", "radius-pill"],
    related: ["Conversation", "EmptyState"],
    preview: () => <ConversationEmpty title="What can I help with?" description="Ask about projects or clients." suggestions={suggestions.slice(0, 2)} onSuggestion={() => {}} />,
    controls: {
      align: { type: "select", options: ["start", "center"], default: "start" },
      title: { type: "text", default: "What can I help you move forward?" },
      description: { type: "text", default: "Ask about projects, clients, meetings or documents." },
    },
    playground: ({ align, title, description }) => <ConversationEmpty align={align as "start" | "center"} title={title} description={description} suggestions={suggestions} onSuggestion={() => {}} />,
  },
  [
    {
      name: "Start of a conversation",
      description: "A greeting with three starter prompts for a new thread.",
      render: () => <ConversationEmpty title="What can I help you move forward?" description="Ask about projects, clients, meetings or documents." suggestions={suggestions} onSuggestion={() => {}} />,
      code: `<ConversationEmpty title="What can I help you move forward?" description="Ask about projects, clients, meetings or documents." suggestions={[{ label: "Summarize my projects" }, { label: "Find a client" }, { label: "Prepare for a meeting" }]} onSuggestion={handleSuggestion} />`,
    },
    {
      name: "Centered in a panel",
      description: "A centered greeting suits a compact conversation panel.",
      render: () => <div className="h-(--size-step-64) rounded-card border border-border-subtle"><ConversationEmpty align="center" title="Ask a question" description="Start with a project or client." suggestions={[suggestions[0]!]} onSuggestion={() => {}} /></div>,
      code: `<ConversationEmpty align="center" title="Ask a question" description="Start with a project or client." suggestions={[{ label: "Summarize my projects" }]} onSuggestion={handleSuggestion} />`,
    },
    {
      name: "Without suggestions",
      description: "Use a short greeting when prompts would repeat nearby actions.",
      render: () => <ConversationEmpty title="Start a conversation" description="Ask about the work on your desk." />,
      code: `<ConversationEmpty title="Start a conversation" description="Ask about the work on your desk." />`,
    },
    {
      name: "New assistant chat with composer",
      description: "The empty greeting occupies the same readable Conversation column as its footer composer in a new chat.",
      render: () => <div className="flex h-(--size-step-96) flex-col"><Conversation footer={<EditorComposer aria-label="Ask the assistant" size="compact" sendAction={{ label: "Send", onPress: () => {} }} />}><ConversationEmpty title="What can I help you move forward?" description="Ask about your projects and clients." suggestions={suggestions} onSuggestion={() => {}} /></Conversation></div>,
      code: `<Conversation footer={<EditorComposer aria-label="Ask the assistant" sendAction={{ label: "Send", onPress: send }} />}><ConversationEmpty title="What can I help you move forward?" suggestions={suggestions} onSuggestion={startPrompt} /></Conversation>`,
    },
  ],
);

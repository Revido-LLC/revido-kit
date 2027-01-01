"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { EditorComposer } from "../../editor/composer";
import { fromMarkdown } from "../../editor/codec/from-markdown";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Message, MessageMark } from "./message";
import { MessageEditButton } from "./message-actions";
import { MessageGroup } from "./message-group";
import { Conversation } from "../conversation/conversation";

const sentAt = "2026-11-11T09:53:00Z";
const now = new Date("2026-11-11T12:00:00Z");
const files = [
  { id: "report", name: "quarterly-financial-report.pdf", type: "application/pdf", size: 12288, href: "/report.pdf" },
  { id: "notes", name: "meeting-notes.md", type: "text/markdown", size: 100, href: "/notes.md" },
];
const imagePreview = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect x="8" y="8" width="80" height="80" rx="8" fill="none" stroke="currentColor"/><circle cx="34" cy="35" r="7" fill="none" stroke="currentColor"/><path d="M14 74l22-23 13 13 14-18 19 25" fill="none" stroke="currentColor"/></svg>');

function EditableQuestion() {
  const [text, setText] = useState("Summarise the report and notes.");
  const [draft, setDraft] = useState(() => fromMarkdown(text));
  const [markdown, setMarkdown] = useState(text);
  const [editing, setEditing] = useState(true);
  const open = () => { setDraft(fromMarkdown(text)); setMarkdown(text); setEditing(true); };
  const save = () => { setText(markdown.trim() || text); setEditing(false); };
  return (
    <Message
      from="user"
      sentAt={sentAt}
      now={now}
      timeZone="UTC"
      actions={<MessageEditButton onPress={open} />}
      editor={editing ? (
        <EditorComposer
          aria-label="Edit message"
          value={draft}
          onChange={({ json, markdown: next }) => { setDraft(json); setMarkdown(next); }}
          onSubmit={save}
          sendAction={{ onPress: save, label: "Save and resend" }}
          footer={{ left: <Button variant="ghost" size="sm" onPress={() => setEditing(false)}>Cancel</Button> }}
        />
      ) : undefined}
    >
      <p>{text}</p>
    </Message>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "Message",
    samples: {
      MessageCopyButton: `<MessageCopyButton text="Orders leave the same day." />`,
      MessageEditButton: `<MessageEditButton onPress={() => toast("Edit")} />`,
      MessageGroup: `<MessageGroup copyText="Orders leave the same day." model="Assistant" sentAt="2026-10-12T09:30:00Z" timeZone="UTC">
  <Message from="assistant" author="Assistant">Orders leave the same day.</Message>
</MessageGroup>`,
      MessageMark: `<MessageMark tone="brand" />`,
    },
    category: "data-display",
    status: "beta",
    description: "A conversation turn with text, sent file cards, and time and actions floating at its bottom edge.",
    whenToUse: ["Show a user turn or assistant reply in a conversation transcript.", "Keep sent files below the text and reveal time and actions on hover, focus, or touch tap."],
    whenNotToUse: ["Before the first words of a reply, use TypingIndicator.", "For a standalone notice outside a conversation, use Callout."],
    keyboard: ["Tab — focus sent files and reveal the floating actions.", "Enter or Space — activate a focused action.", "Enter in an inline editor — submit it, when the editor sends on Enter."],
    tokens: ["muted", "border-subtle", "popover", "shadow-popover", "radius-control", "duration-fast", "primary-subtle", "primary-text", "foreground-tertiary", "warning", "radius-card", "radius-pill"],
    related: ["Conversation", "AttachmentCard", "Prose", "TypingIndicator", "WorkSteps", "Avatar"],
    subcomponents: ["MessageMark", "MessageCopyButton", "MessageEditButton", "MessageGroup"],
    preview: () => <Message from="assistant" identity="hidden" author="Assistant" sentAt={sentAt} now={now} timeZone="UTC"><p>I found three matching records.</p></Message>,
    controls: {
      from: { type: "select", options: ["assistant", "user"], default: "assistant" },
      identity: { type: "select", options: ["shown", "hidden"], default: "shown" },
      status: { type: "select", options: ["complete", "streaming", "cancelled", "failed"], default: "complete" },
    },
    playground: ({ from, identity, status }) => <Message from={from as "assistant" | "user"} identity={identity as "shown" | "hidden"} status={status as "complete" | "streaming" | "cancelled" | "failed"} sentAt={sentAt} now={now} timeZone="UTC"><p>I found three matching records.</p></Message>,
  },
  [
    {
      name: "Text with two files",
      description: "The user text stays in its bubble; sent file cards follow below it.",
      render: () => <Message from="user" sentAt={sentAt} now={now} timeZone="UTC" attachments={files} onOpenAttachment={() => {}}><p>Summarise the report and notes.</p></Message>,
      code: '<Message from="user" attachments={message.attachments} onOpenAttachment={setPreviewItem}><p>Summarise the report and notes.</p></Message>',
    },
    {
      name: "File-only turn",
      description: "A file-only user turn shows cards and floating time without an empty bubble.",
      render: () => <Message from="user" sentAt={sentAt} now={now} timeZone="UTC" attachments={files}>{null}</Message>,
      code: '<Message from="user" sentAt={message.sentAt} attachments={message.attachments}>{null}</Message>',
    },
    {
      name: "Copy a reply",
      description: "A reply without its visible identity reveals time, copy and retry together beneath the text.",
      render: () => <Message from="assistant" identity="hidden" author="Assistant" sentAt={sentAt} now={now} timeZone="UTC" copyText="I found three matching records." actions={<Button variant="ghost" size="icon-xs" aria-label="Retry" onPress={() => {}}><RotateCcw /></Button>}><p>I found three matching records.</p></Message>,
      code: '<Message from="assistant" identity="hidden" author="Assistant" sentAt={reply.sentAt} copyText={reply.text} actions={<Button variant="ghost" size="icon-sm" aria-label="Retry" onPress={retry}><RotateCcw /></Button>}><p>{reply.text}</p></Message>',
    },
    {
      name: "User message being edited",
      description: "An edit action under the user's own message swaps the bubble for a prefilled composer; Cancel restores it and Save and resend replaces the message.",
      render: () => <EditableQuestion />,
      code: '<Message from="user" actions={<MessageEditButton onPress={startEditing} />} editor={editing ? <EditorComposer aria-label="Edit message" value={draft} onChange={({ json }) => setDraft(json)} onSubmit={resend} sendAction={{ onPress: resend, label: "Save and resend" }} footer={{ left: <Button variant="ghost" size="sm" onPress={cancel}>Cancel</Button> }} /> : undefined}><p>{message.text}</p></Message>',
    },
    {
      name: "Image thumbnail",
      description: "A preview URL turns an image attachment into a rounded thumbnail.",
      render: () => <Message from="user" sentAt={sentAt} now={now} timeZone="UTC" attachments={[{ id: "image", name: "sketch.svg", type: "image/svg+xml", size: 2048, previewUrl: imagePreview }]}><p>What is in this sketch?</p></Message>,
      code: '<Message from="user" attachments={[{ id: "image", name: "sketch.svg", type: "image/svg+xml", size: 2048, previewUrl: file.previewUrl }]}><p>What is in this sketch?</p></Message>',
    },
    {
      name: "Continued and stopped",
      description: "A continuation keeps its column while a cancelled reply explains the saved partial text.",
      render: () => <div className="flex flex-col gap-4"><Message from="assistant" sentAt={sentAt} now={now} timeZone="UTC"><p>Here is the summary.</p></Message><Message from="assistant" continued status="cancelled" sentAt={sentAt} now={now} timeZone="UTC"><p>The oldest item is due tomorrow.</p></Message></div>,
      code: '<Message from="assistant" continued status="cancelled" sentAt={reply.sentAt}><p>{reply.partialText}</p></Message>',
    },
    {
      name: "Grouped answer and model switch",
      description: "Copy answer joins the three messages in reading order; hover, focus, or tap a message for its own Copy and model. A model notice closes the first group before the next mark.",
      render: () => <div className="flex h-(--size-step-96) flex-col"><Conversation width="readable" stickToBottom={false}>
        <MessageGroup sentAt={sentAt} now={now} timeZone="UTC" copyTexts={["I checked the projects.", "Health is largely unset.", "[Willow Mobile App](https://example.test/willow) is the only project in flight."]} model="DeepSeek Flash">
          <Message from="assistant" author="Assistant" avatar={<MessageMark tone="brand" />} meta="floating" model="DeepSeek Flash" hideTimeRow copyText="I checked the projects.">I checked the projects.</Message>
          <Message from="assistant" author="Assistant" continued meta="floating" model="DeepSeek Flash" hideTimeRow copyText="Health is largely unset.">Health is largely unset.</Message>
          <Message from="assistant" author="Assistant" continued meta="floating" model="DeepSeek Flash" hideTimeRow copyText="[Willow Mobile App](https://example.test/willow) is the only project in flight.">Willow Mobile App is the only project in flight.</Message>
        </MessageGroup>
        <MessageGroup sentAt={sentAt} now={now} timeZone="UTC" modelNotice="Now answering with Claude Sonnet 5" copyTexts={["The next check is ready."]} copyLabel="Copy" model="Claude Sonnet 5">
          <Message from="assistant" author="Assistant" avatar={<MessageMark tone="brand" />} meta="floating" model="Claude Sonnet 5" hideTimeRow copyText="The next check is ready.">The next check is ready.</Message>
        </MessageGroup>
      </Conversation></div>,
      code: `<MessageGroup copyTexts={group.map(message => message.copyText)} model="DeepSeek Flash"><Message from="assistant" author="Assistant" meta="floating" hideTimeRow copyText={message.copyText} model="DeepSeek Flash">{message.body}</Message></MessageGroup>`,
    },
    {
      name: "Inherited inline identity and raised question",
      description: "The compact mark and From Slack remain visible in a panel, including on continued messages. On touch, tap a message to toggle its actions.",
      render: () => <div className="flex h-(--size-step-80) flex-col"><Conversation width="readable" density="compact"><Message from="user">What changed in the scope?</Message><Message from="assistant" author="Assistant" identity="inline" avatar={<MessageMark tone="brand" inline />} origin="From Slack" meta="floating" copyText="The scope changed.">The scope changed.</Message><Message from="assistant" author="Assistant" identity="inline" continued origin="From Slack" meta="floating" copyText="The owner approved it after reviewing the full scope and the team is ready to carry the changes into the next milestone.">The owner approved it after reviewing the full scope and the team is ready to carry the changes into the next milestone.</Message></Conversation></div>,
      code: `<Message from="assistant" identity="inline" origin="From Slack" meta="floating" copyText={message.copyText}>The scope changed.</Message>`,
    },
    {
      name: "Model switch inside one answer",
      description: "A model notice splits one uninterrupted answer into two copyable groups with their own model labels.",
      render: () => <div className="flex h-(--size-step-80) flex-col"><Conversation width="readable" density="compact">
        <MessageGroup sentAt={sentAt} now={now} timeZone="UTC" copyTexts={["I checked the module plan."]} model="DeepSeek Flash"><Message from="assistant" author="Assistant" avatar={<MessageMark tone="brand" />} meta="floating" model="DeepSeek Flash" hideTimeRow copyText="I checked the module plan.">I checked the module plan.</Message></MessageGroup>
        <MessageGroup sentAt={sentAt} now={now} timeZone="UTC" modelNotice="Now answering with Claude Sonnet 5" copyTexts={["The owner should confirm the revised date."]} model="Claude Sonnet 5"><Message from="assistant" author="Assistant" avatar={<MessageMark tone="brand" />} meta="floating" model="Claude Sonnet 5" hideTimeRow copyText="The owner should confirm the revised date.">The owner should confirm the revised date.</Message></MessageGroup>
      </Conversation></div>,
      code: `<MessageGroup model="DeepSeek Flash">{firstPart}</MessageGroup><MessageGroup modelNotice="Now answering with Claude Sonnet 5" model="Claude Sonnet 5">{nextPart}</MessageGroup>`,
    },
    { name: "User and assistant in both themes", description: "Hover, focus, or tap either message to reveal its floating time and actions.", render: () => <div className="flex flex-col gap-6">{["", "dark"].map((theme) => <div key={theme} className={`${theme} flex flex-col gap-6 rounded-card bg-background p-3 text-foreground`}><Message from="user" sentAt={sentAt} now={now} timeZone="UTC" actions={<MessageEditButton onPress={() => {}} />}><p>Can you find the latest proposal?</p></Message><Message from="assistant" sentAt={sentAt} now={now} timeZone="UTC" copyText="I found the latest proposal." model="Claude Sonnet 5"><p>I found the latest proposal.</p></Message></div>)}</div>, code: '<Message from="user" sentAt={sentAt} actions={<MessageEditButton onPress={edit} />}>Can you find the latest proposal?</Message><Message from="assistant" sentAt={sentAt} copyText={reply.text} model="Claude Sonnet 5">{reply.text}</Message>' },
  ],
);

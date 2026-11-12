"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { EditorComposer } from "../../editor/composer";
import { fromMarkdown } from "../../editor/codec/from-markdown";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Message, MessageEditButton } from "./message";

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
    category: "data-display",
    status: "beta",
    description: "A conversation turn with text, sent file cards, and a consistent time and actions row.",
    whenToUse: ["Show a user turn or assistant reply in a conversation transcript.", "Keep sent files below the text and place the time in one quiet row."],
    whenNotToUse: ["Before the first words of a reply, use TypingIndicator.", "For a standalone notice outside a conversation, use Callout."],
    keyboard: ["Tab — focus sent files and supplied actions.", "Enter or Space — activate a focused action.", "Enter in an inline editor — submit it, when the editor sends on Enter."],
    tokens: ["muted", "background-raised", "border", "secondary", "foreground-tertiary", "warning", "radius-card", "radius-pill"],
    related: ["Conversation", "AttachmentCard", "Prose", "TypingIndicator", "WorkSteps", "Avatar"],
    subcomponents: ["MessageMark", "MessageCopyButton", "MessageEditButton"],
    preview: () => <Message from="assistant" identity="hidden" author="Rev" sentAt={sentAt} now={now} timeZone="UTC"><p>I found three matching records.</p></Message>,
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
      description: "A file-only user turn shows cards and time without an empty bubble.",
      render: () => <Message from="user" sentAt={sentAt} now={now} timeZone="UTC" attachments={files}>{null}</Message>,
      code: '<Message from="user" sentAt={message.sentAt} attachments={message.attachments}>{null}</Message>',
    },
    {
      name: "Copy a reply",
      description: "A reply without its visible identity keeps time, copy and retry together beneath the text.",
      render: () => <Message from="assistant" identity="hidden" author="Rev" sentAt={sentAt} now={now} timeZone="UTC" copyText="I found three matching records." actions={<Button variant="ghost" size="icon-sm" aria-label="Retry" onPress={() => {}}><RotateCcw /></Button>}><p>I found three matching records.</p></Message>,
      code: '<Message from="assistant" identity="hidden" author="Rev" sentAt={reply.sentAt} copyText={reply.text} actions={<Button variant="ghost" size="icon-sm" aria-label="Retry" onPress={retry}><RotateCcw /></Button>}><p>{reply.text}</p></Message>',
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
  ],
);

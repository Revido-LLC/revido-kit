"use client";
import { defineExamples } from "../../lib/examples";
import { KitProvider } from "../../providers/kit-provider";
import { ChatReplyPreview } from "./chat-reply-preview";
export const { meta, examples } = defineExamples({
  component: "ChatReplyPreview", category: "data-display", status: "beta",
  preview: () => <ChatReplyPreview sender="Jan" text="See you tomorrow" onCancel={() => {}} />,
  description: "Compact reply or editing context above a chat composer with a one-line snippet and cancellation.",
  whenToUse: ["Place in ChatComposerShell.top while replying or editing.", "Use media to show a named photo/video/audio/document glyph.", "KitProvider.messages translates complete heading/cancel phrases; label and cancelLabel take precedence."],
  whenNotToUse: ["Message quotes use ChatBubble.quote."],
  keyboard: ["Tab to Cancel; Enter/Space calls onCancel."],
  related: ["ChatComposerShell", "ChatBubble"],
}, [
  { name: "Reply and media",
  description: "Shows reply and media with ChatReplyPreview. Use it to place in ChatComposerShell.top while replying or editing.", render: () => <ChatReplyPreview sender="Jan" text="The welcome screen preview" media="image" onCancel={() => {}} />, code: '<ChatComposerShell top={<ChatReplyPreview sender="Jan" text="The welcome screen preview" media="image" onCancel={cancelReply} />} editor={editor} />' },
  { name: "Dutch reply and editing",
  description: "Shows dutch reply and editing with ChatReplyPreview. Use it to place in ChatComposerShell.top while replying or editing.", render: () => <KitProvider locale="nl-NL" messages={{ "Replying to {sender}": "Reageren op {sender}", "Editing message": "Bericht bewerken", "Cancel reply": "Antwoord annuleren", "Cancel editing": "Bewerken annuleren" }}><div className="flex flex-col gap-2"><ChatReplyPreview sender="Jan" text="Morgen bespreken?" onCancel={() => {}} /><ChatReplyPreview variant="edit" text="Ik pas het bericht aan." onCancel={() => {}} /></div></KitProvider>, code: '<ChatReplyPreview variant="edit" text={draft} onCancel={cancelEditing} />' },
]);

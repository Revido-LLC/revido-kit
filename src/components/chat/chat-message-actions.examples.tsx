"use client";
import { useRef, useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Input } from "../input/input";
import { ChatBubble, ChatComposerShell } from "./chat";
import { ChatMessageActions } from "./chat-message-actions";
import { ChatReactionPicker } from "./chat-reaction-picker";
import { ChatReplyPreview } from "./chat-reply-preview";

/** Local composition fixture for actions, anchored reactions and composer context. */
export function ChatActionsExample() {
  const root = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const [picker, setPicker] = useState(false);
  const [reaction, setReaction] = useState<string | null>("❤️");
  const [mode, setMode] = useState<"reply" | "edit" | null>("reply");
  const [selected, setSelected] = useState(false);
  const [highlighted, setHighlighted] = useState(false);
  return <div className="flex w-full justify-center"><div ref={root} className="flex w-full max-w-xl flex-col gap-6 rounded-dialog border border-border bg-chat pt-12">
    <div className="flex flex-col gap-4 px-4 pb-6">
      <ChatBubble ref={anchor} messageId="actions-demo" sender="Jan" time="17:57" direction="in" text="See you tomorrow 👋" highlighted={highlighted} selected={selected} onReactionClick={() => setReaction(null)} reactions={reaction ? [{ emoji: reaction, count: 1, selected: true }] : []} actions={<ChatMessageActions onReact={() => setPicker(true)} onReply={() => setMode("reply")} replyShortcut onEditShortcut={() => setMode("edit")} items={[
        { id: "edit", label: "Edit", shortcut: "E", onPress: () => setMode("edit") },
        { id: "select", label: "Select", onPress: () => setSelected(!selected) },
        { id: "highlight", label: "Highlight", onPress: () => setHighlighted(!highlighted) },
        { id: "delete", label: "Delete", tone: "danger", disabled: true, disabledReason: "Only the author can delete this message", onPress: () => {} },
      ]} />} />
      <ChatBubble messageId="compact-demo" sender="You" time="17:58" direction="out" text="Perfect!" status="read" edited />
    </div>
    <ChatComposerShell top={mode ? <ChatReplyPreview variant={mode} sender="Jan" text="See you tomorrow 👋" onCancel={() => setMode(null)} /> : undefined} editor={<Input aria-label="Message" placeholder="Write a message…" />} />
    <ChatReactionPicker triggerRef={anchor} isOpen={picker} onOpenChange={setPicker} value={reaction} onChange={(value) => { setReaction(value); setPicker(false); }} placement="top start" />
  </div></div>;
}
export const { meta, examples } = defineExamples({
  component: "ChatMessageActions",
  samples: {
    ChatMessageActions: `<ChatMessageActions onReply={() => toast("Reply")} items={[{ id: "copy", label: "Copy", onPress: () => toast("Copied") }]} />`,
  }, category: "actions", status: "beta",
  preview: () => <ChatMessageActions onReact={() => {}} onReply={() => {}} items={[{ id: "copy", label: "Copy", onPress: () => {} }]} />,
  description: "Bubble hover/focus actions with quick reactions, replies, consumer menu items and touch long-press.",
  whenToUse: ["Place in ChatBubble.actions; the bubble owns absolute positioning without reflow.", "Pass items with consumer labels and callbacks for copy, edit, delete, forward or info.", "Disabled controls explain their reason; menu reasons stay visible on touch and have hover tooltips.", "Optional R/E shortcuts apply only when the article itself is focused; nested inputs and controls keep their keys."],
  whenNotToUse: ["Conversation-level actions use a header Menu."],
  keyboard: ["Focus a bubble, then Tab to React, Reply and More.", "Enter/Space opens More; arrows navigate; Escape dismisses.", "Hold a bubble on touch for 500ms to open all actions; moving to scroll cancels."],
  related: ["ChatBubble", "ChatReactionPicker", "ChatReplyPreview", "Menu"],
}, [
  { name: "Message actions",
  description: "Shows message actions with ChatMessageActions. Use it to place in ChatBubble.actions; the bubble owns absolute positioning without reflow.", render: () => <ChatActionsExample />, code: '<ChatBubble messageId="m1" sender="Jan" direction="in" time="17:57" text="See you tomorrow" actions={<ChatMessageActions onReact={openPicker} onReply={reply} replyShortcut onEditShortcut={edit} items={[{ id: "copy", label: "Copy", onPress: copy }]} />} />' },
  { name: "Disabled actions",
  description: "Shows disabled actions with ChatMessageActions. Use it to place in ChatBubble.actions; the bubble owns absolute positioning without reflow.", render: () => <ChatBubble messageId="locked" sender="Jan" time="17:57" direction="in" text="A locked message" actions={<ChatMessageActions onReply={() => {}} replyDisabled replyDisabledReason="Conversation is archived" />} />, code: '<ChatMessageActions onReply={reply} replyDisabled replyDisabledReason="Conversation is archived" />' },
]);

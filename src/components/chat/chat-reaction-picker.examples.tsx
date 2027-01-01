"use client";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { PopoverTrigger } from "../popover/popover";
import { ChatReactionPicker } from "./chat-reaction-picker";
function PickerExample({ custom = false }: { custom?: boolean }) {
  const [value, setValue] = useState<string | null>("👍");
  return <PopoverTrigger><Button variant="outline">Choose reaction</Button><ChatReactionPicker value={value} onChange={setValue} emojis={custom ? ["🎉", "🙌", "🚀", "✅", "👀", "❤️"] : undefined} /></PopoverTrigger>;
}
export const { meta, examples } = defineExamples({
  component: "ChatReactionPicker",
  samples: {
    ChatReactionPicker: `const [emoji, setEmoji] = useState("👍");

<ChatReactionPicker value={emoji} onChange={(next) => setEmoji(next ?? "")} inline />`,
  }, category: "overlays", status: "beta",
  preview: () => <PickerExample />,
  description: "Anchored quick emoji reactions and a searchable compact English/Dutch emoji collection.",
  whenToUse: ["Pass bubble triggerRef, isOpen and onOpenChange, or compose inside PopoverTrigger.", "value is the current reader's reaction. onChange(null) removes the same selected emoji.", "Defaults to six quick emoji and 36 common emoji; emojiList replaces the small offline dataset.", "Names follow the provider locale (English/Dutch); search matches both languages. Other locales can provide emojiList."],
  whenNotToUse: ["Full emoji authoring keyboards need a dedicated composer integration."],
  keyboard: ["Tab between named toggle buttons; Enter/Space selects.", "More emoji reveals search and results; Escape closes the popover."],
  related: ["ChatMessageActions", "Popover", "ChatBubble"],
}, [
  { name: "Quick reactions",
  description: "Shows quick reactions with ChatReactionPicker. Use it to pass bubble triggerRef, isOpen and onOpenChange, or compose inside PopoverTrigger.", render: () => <PickerExample />, code: '<PopoverTrigger><Button>React</Button><ChatReactionPicker value={reaction} onChange={setReaction} /></PopoverTrigger>' },
  { name: "Custom quick row",
  description: "Shows custom quick row with ChatReactionPicker. Use it to pass bubble triggerRef, isOpen and onOpenChange, or compose inside PopoverTrigger.", render: () => <PickerExample custom />, code: '<ChatReactionPicker triggerRef={bubbleRef} isOpen={open} onOpenChange={setOpen} emojis={["🎉", "🙌", "🚀", "✅", "👀", "❤️"]} value={reaction} onChange={setReaction} />' },
]);

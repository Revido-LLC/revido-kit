"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useLocale } from "react-aria";
import { cn } from "../../lib/cn";
import { inputHints } from "../../lib/input-hints";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { Input } from "../input/input";
import { Popover, PopoverTrigger, type PopoverProps } from "../popover/popover";
import { chatEmoji, type ChatEmoji } from "./chat-emoji";

export interface ChatReactionPickerProps extends Omit<PopoverProps, "children" | "onChange"> {
  /** Current reader's reaction; choosing it again calls onChange(null). */
  value?: string | null;
  /** Persist a reaction or remove it with null; close the popover in this callback if desired. */
  onChange: (emoji: string | null) => void;
  /** Quick row; defaults to six common reactions. */
  emojis?: readonly string[];
  /** Optional compact replacement dataset with accessible names in English/Dutch. */
  emojiList?: readonly ChatEmoji[];
}
/** Anchored reaction popover. Use triggerRef + isOpen or PopoverTrigger; the consumer owns reaction persistence. */
export function ChatReactionPicker({ value, onChange, emojis = ["👍", "❤️", "😂", "😮", "😢", "🙏"], emojiList = chatEmoji, className, "aria-label": label, ...props }: ChatReactionPickerProps) {
  const t = useKitMessages();
  return <Popover {...props} size={props.size ?? "compact"} aria-label={label ?? t("Choose a reaction")} className={cn("overflow-y-auto p-2", className)}><ReactionOptions value={value} onChange={onChange} emojis={emojis} emojiList={emojiList} /></Popover>;
}
function ReactionOptions({ value, onChange, emojis, emojiList }: Pick<ChatReactionPickerProps, "value" | "onChange"> & { emojis: readonly string[]; emojiList: readonly ChatEmoji[] }) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const [query, setQuery] = useState("");
  const search = query.trim().toLocaleLowerCase(locale);
  const name = (emoji: string) => {
    const entry = emojiList.find((item) => item.emoji === emoji);
    return entry ? locale.startsWith("nl") ? entry.nl : entry.en : emoji;
  };
  const pick = (emoji: string) => <Button key={emoji} variant="ghost" size="icon" aria-label={t("React with {emoji}", { emoji: `${name(emoji)} ${emoji}` })} aria-pressed={value === emoji} onPress={() => onChange(value === emoji ? null : emoji)} className={cn("shrink-0 text-lg", value === emoji && "bg-primary-subtle ring-2 ring-primary")}><span aria-hidden>{emoji}</span></Button>;
  const filtered = emojiList.filter((item) => `${item.emoji} ${item.en} ${item.nl}`.toLocaleLowerCase(locale).includes(search));
  return <div data-slot="chat-reaction-picker" className="min-w-0">
    <div role="group" aria-label={t("Quick reactions")} className="flex flex-wrap items-center gap-1">
      {[...new Set(emojis)].map(pick)}
      <PopoverTrigger>
        <Button variant="ghost" size="icon" aria-label={t("More emoji")}><Icon as={Plus} /></Button>
        <Popover aria-label={t("Emoji results")} placement="bottom end" size="compact" className="overflow-y-auto p-2">
          <div className="flex min-w-0 flex-col gap-2">
            <Input hasTouchArea {...inputHints("search")} aria-label={t("Search emoji")} placeholder={t("Search emoji")} value={query} onChange={(event) => setQuery(event.target.value)} />
            <div role="group" aria-label={t("Emoji results")} className="grid max-h-(--size-step-48) grid-cols-7 gap-1 overflow-y-auto">
              {filtered.map((entry) => pick(entry.emoji))}
            </div>
            {!filtered.length ? <p role="status" className="m-0 p-2 text-xs text-foreground-secondary">{t("No emoji found")}</p> : null}
          </div>
        </Popover>
      </PopoverTrigger>
    </div>
  </div>;
}

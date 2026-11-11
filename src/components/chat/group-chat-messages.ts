import { cachedDateTimeFormat } from "../../lib/intl-formatters";
import { createKitMessageFormatter, type KitMessages } from "../../lib/messages";

/** Transport-independent message identity. Extend with body/media fields; grouping retains the original objects. */
export interface ChatMessage {
  id: string;
  timestamp: string | number | Date;
  senderId: string;
  direction: "in" | "out" | "system";
  /** Numeric sequence or lexically sortable transport key. Equal/missing keys retain input order. */
  tiebreak?: string | number;
}
/** Consecutive messages from one sender/direction; a system notice always occupies its own group. */
export interface ChatSenderGroup<T extends ChatMessage = ChatMessage> {
  key: string;
  senderId: string;
  direction: T["direction"];
  items: T[];
}
/** A calendar day in the requested timezone, with a localized display label. */
export interface ChatDaySection<T extends ChatMessage = ChatMessage> {
  key: string;
  label: string;
  groups: ChatSenderGroup<T>[];
}
/** Explicit clock/zone make server rendering and transport replays deterministic. */
export interface GroupChatMessagesOptions<T extends ChatMessage = ChatMessage> {
  locale?: string;
  timeZone?: string;
  now?: string | number | Date;
  /** Maximum gap between adjacent messages in a group, inclusive. @default 300000 */
  groupGapMs?: number;
  /** Same partial message catalog as KitProvider, for Today and Yesterday. */
  messages?: KitMessages;
  /** Override sorting of equal timestamps (e.g. a transport-specific sequence). */
  compareTiebreak?: (a: T, b: T) => number;
}

/**
 * Sort a copy into calendar days → consecutive sender groups → original items.
 * Use for chat histories, not audit logs whose recorded input order is authoritative (Timeline).
 * Today/Yesterday use the Kit catalog; weekdays (past six days) and dates use Intl.
 * Calendar arithmetic, rather than 24-hour subtraction, handles DST. Invalid dates/zones/gaps throw RangeError.
 */
export function groupChatMessages<T extends ChatMessage>(messages: readonly T[], {
  locale = "en-US", timeZone, now = new Date(), groupGapMs = 5 * 60 * 1000, messages: catalog,
  compareTiebreak = (a, b) => typeof a.tiebreak === "number" && typeof b.tiebreak === "number"
    ? a.tiebreak - b.tiebreak
    : a.tiebreak === undefined || b.tiebreak === undefined ? 0 : String(a.tiebreak) < String(b.tiebreak) ? -1 : String(a.tiebreak) > String(b.tiebreak) ? 1 : 0,
}: GroupChatMessagesOptions<T> = {}): ChatDaySection<T>[] {
  const clock = new Date(now).getTime();
  if (!Number.isFinite(clock) || !Number.isFinite(groupGapMs) || groupGapMs < 0) throw new RangeError("Chat requires valid dates and a non-negative finite groupGapMs");
  const keys = cachedDateTimeFormat("en-US-u-ca-gregory-nu-latn", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  const day = (timestamp: number) => {
    const parts = keys.formatToParts(timestamp);
    const part = (type: string) => parts.find((p) => p.type === type)!.value;
    return `${part("year")}-${part("month")}-${part("day")}`;
  };
  const ordinal = (key: string) => Date.parse(`${key}T00:00:00Z`) / 86400000;
  const today = day(clock);
  const t = createKitMessageFormatter(catalog);
  const weekday = cachedDateTimeFormat(locale, { timeZone, weekday: "long" });
  const date = cachedDateTimeFormat(locale, { timeZone, day: "numeric", month: "long" });
  const fullDate = cachedDateTimeFormat(locale, { timeZone, day: "numeric", month: "long", year: "numeric" });
  const sorted = messages.map((item, index) => {
    const timestamp = new Date(item.timestamp).getTime();
    if (!Number.isFinite(timestamp)) throw new RangeError(`Invalid chat timestamp for ${item.id}`);
    return { item, timestamp, index };
  }).sort((a, b) => a.timestamp - b.timestamp || compareTiebreak(a.item, b.item) || a.index - b.index);
  const sections: ChatDaySection<T>[] = [];
  let previousTime = -Infinity;
  for (const { item, timestamp } of sorted) {
    const key = day(timestamp);
    let section = sections.at(-1);
    if (section?.key !== key) {
      const age = ordinal(today) - ordinal(key);
      const label = age === 0 ? t("Today") : age === 1 ? t("Yesterday") : age > 1 && age < 7 ? weekday.format(timestamp) : (key.slice(0, 4) === today.slice(0, 4) ? date : fullDate).format(timestamp);
      section = { key, label, groups: [] };
      sections.push(section);
    }
    const group = section.groups.at(-1);
    if (item.direction !== "system" && group?.direction === item.direction && group.senderId === item.senderId && timestamp - previousTime <= groupGapMs) group.items.push(item);
    else section.groups.push({ key: item.id, senderId: item.senderId, direction: item.direction, items: [item] });
    previousTime = timestamp;
  }
  return sections;
}

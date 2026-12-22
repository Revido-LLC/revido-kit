"use client";

import { useKitMessages } from "../../providers/kit-messages";

import { Bot, Circle, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useLocale } from "react-aria";
import { cn } from "../../lib/cn";
import { cachedDateTimeFormat, cachedRelativeTimeFormat } from "../../lib/intl-formatters";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { StatusIcon, type StatusCategory } from "../status-icon/status-icon";
import { Tooltip } from "../tooltip/tooltip";

/** A small marker: workflow status, person, ordinary icon, or automation. */
export type TimelineLeading =
  | { kind: "status"; category: StatusCategory }
  | { kind: "avatar"; name: string; src?: string }
  | { kind: "icon"; icon: LucideIcon }
  | { kind: "bot" };

/** One dated activity sentence, with optional concise detail and editing links. */
export interface TimelineEvent {
  id: string;
  createdAt: string;
  actor?: ReactNode;
  action: ReactNode;
  details?: ReactNode;
  /**
   * Right-aligned value on the first line (for example `<Amount signDisplay="exceptZero" />`).
   * Read by screen readers right after the sentence. Keep it short: it never wraps.
   * RecordCommentStream event lines show it too, before the time.
   */
  trailing?: ReactNode;
  leading?: TimelineLeading;
  tone?: "default" | "warning" | "danger";
}

/** "Today" / "Yesterday" in the Kit locale ("Vandaag" / "Gisteren" in nl-NL), from Intl's relative day names. */
function relativeDayTitle(locale: string, days: 0 | -1) {
  const text = cachedRelativeTimeFormat(locale).format(days, "day");
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}

function relativeTime(date: Date, now: Date, locale: string) {
  const seconds = (date.getTime() - now.getTime()) / 1000;
  const magnitude = Math.abs(seconds);
  const unit = magnitude < 60 ? "second" : magnitude < 3600 ? "minute" : magnitude < 86400 ? "hour" : magnitude < 604800 ? "day" : magnitude < 2592000 ? "week" : magnitude < 31536000 ? "month" : "year";
  const divisor = { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800, month: 2592000, year: 31536000 }[unit];
  return cachedRelativeTimeFormat(locale).format(Math.round(seconds / divisor), unit);
}

// Day keys only need to be stable and comparable; they are never shown, so they use a fixed
// locale (Gregorian calendar, Latin digits) regardless of the Kit locale.
const KEY_LOCALE = "en-US";

/** Calendar day of `date` in `timeZone` as `YYYY-MM-DD`. */
function dayKey(date: Date, timeZone: string | undefined) {
  const parts = cachedDateTimeFormat(KEY_LOCALE, { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const part = (type: string) => parts.find((entry) => entry.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/** The calendar day before `key`. Pure date arithmetic, so DST days of 23 or 25 hours cannot skew it. */
function previousDayKey(key: string) {
  const [year = 0, month = 1, day = 1] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day - 1)).toISOString().slice(0, 10);
}

/** Shared activity row for Timeline and interleaved RecordCommentStream events; use as="div" outside a list. */
export function TimelineItem({ event, as: Element = "li", now = new Date(), density = "compact", timeZone, timeFormat = "relative", timeUnavailableLabel: timeUnavailableLabelMessageOverride }: {
  /** Timeline event rendered by timeline item; provide it when showing activity history. */
  event: TimelineEvent;
  /** Element type rendered by timeline item; choose it when semantic HTML needs a different tag. */
  as?: "li" | "div";
  /** Reference time used by timeline item for relative labels; provide it for deterministic rendering or tests. */
  now?: Date;
  /** Row spacing for the timeline item; use compact in dense lists and default or comfortable where space allows. */
  density?: "default" | "compact";
  /** IANA zone for the absolute and time-of-day text. @default the browser zone @throws RangeError for an unknown zone: there is no silent fallback. */
  timeZone?: string;
  /** "relative" ("3 hours ago"), "time" (time of day; the day heading carries the date) or "dateTime" (date and time of day, for logs read item by item; no tooltip, since the text is already complete). @default "relative" */
  timeFormat?: "relative" | "time" | "dateTime";
  /** Shown instead of the time when `createdAt` is not a valid date. Pass a translation for non-English UIs. @default "Time unavailable" */
  timeUnavailableLabel?: string;
}) {
  const t = useKitMessages();
  const timeUnavailableLabel = timeUnavailableLabelMessageOverride === undefined ? t("Time unavailable") : timeUnavailableLabelMessageOverride;
  const { locale } = useLocale();
  const tone = event.tone ?? "default";
  const leading = event.leading;
  const date = new Date(event.createdAt);
  const validDate = !Number.isNaN(date.getTime());
  const absolute = validDate ? cachedDateTimeFormat(locale, { timeZone, dateStyle: "medium", timeStyle: "short" }).format(date) : timeUnavailableLabel;
  const shownTime = validDate ? (timeFormat === "dateTime" ? absolute : timeFormat === "time" ? cachedDateTimeFormat(locale, { timeZone, timeStyle: "short" }).format(date) : relativeTime(date, now, locale)) : absolute;
  return <Element data-slot="timeline-item" data-tone={tone} className={cn("relative flex min-w-0 gap-2 border-s ps-3 text-body", density === "compact" ? "py-2" : "py-3", tone === "warning" ? "border-warning/25" : tone === "danger" ? "border-destructive/25" : "border-border-subtle")}>
    <span data-slot="timeline-marker" className={cn("inline-flex h-[1lh] w-(--size-step-4) shrink-0 items-center justify-center", tone === "warning" ? "text-warning" : tone === "danger" ? "text-destructive" : "text-foreground-tertiary")}>
      {leading?.kind === "avatar" ? <Avatar name={leading.name} src={leading.src} size="xs" className="size-(--size-step-4)" /> : leading?.kind === "status" ? <StatusIcon category={leading.category} className="size-(--size-step-4) text-current" /> : <Icon as={leading?.kind === "bot" ? Bot : leading?.kind === "icon" ? leading.icon : Circle} className="text-current" />}
    </span>
    <div className="min-w-0 flex-1 flex flex-col gap-0.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 text-foreground">{event.actor ? <><span className="font-medium">{event.actor}</span>{" "}</> : null}{event.action}</div>
        {event.trailing != null && event.trailing !== false ? <span data-slot="timeline-trailing" className="shrink-0 whitespace-nowrap tabular-nums text-body text-foreground">{event.trailing}</span> : null}
      </div>
      {event.details ? <div data-slot="timeline-details" className="flex flex-col gap-1 text-xs text-foreground-secondary">{event.details}</div> : null}
      {validDate && timeFormat === "dateTime" ? <time dateTime={event.createdAt} className="self-start text-xs text-foreground-tertiary">{shownTime}</time>
        : validDate ? <Tooltip content={absolute}><Button variant="link" size="xs" className="h-auto self-start p-0 font-normal text-foreground-tertiary"><time dateTime={event.createdAt} title={absolute} className="inline-block rounded-control text-xs text-foreground-tertiary outline-none focus-visible:ring-2 focus-visible:ring-ring">{shownTime}</time></Button></Tooltip> : <span className="text-xs text-foreground-tertiary">{absolute}</span>}
    </div>
  </Element>;
}

/** A compact activity list grouped by day. Use for event history; editable conversations belong in RecordCommentStream. */
export function Timeline({ items, now = new Date(), limit = 5, density = "compact", timeZone, timeFormat = "relative", "aria-label": labelMessageOverride, earlierLabel: earlierLabelMessageOverride, showMoreLabel: showMoreLabelMessageOverride, showLessLabel: showLessLabelMessageOverride, timeUnavailableLabel, className }: {
  /** Items rendered by the timeline; provide them when configuring its content. */
  items: readonly TimelineEvent[];
  /** Reference time used by timeline for relative labels; provide it for deterministic rendering or tests. */
  now?: Date;
  /** Maximum events shown by timeline; set it when older activity should be collapsed. */
  limit?: number;
  /** Row spacing for the timeline; use compact in dense lists and default or comfortable where space allows. */
  density?: "default" | "compact";
  /** IANA zone for day groups, "Today"/"Yesterday" (named in the Kit locale) and absolute times. @default the browser zone @throws RangeError for an unknown zone: there is no silent fallback. */
  timeZone?: string;
  /** "relative" ("3 hours ago"), "time" (time of day; the day heading already carries the date, for histories reviewed after the fact) or "dateTime" (date and time of day on each item, for logs where an item is read on its own). @default "relative" */
  timeFormat?: "relative" | "time" | "dateTime";
  /** Accessible name for the timeline; provide it when the control needs a clear label. */
  "aria-label"?: string;
  /** Heading of the group for events whose `createdAt` is not a valid date. Pass a translation for non-English UIs. @default "Earlier" */
  earlierLabel?: string;
  /** Text of the button that reveals the events beyond `limit`, given how many are hidden. Pass a translation for non-English UIs. @default (hidden) => `Show ${hidden} more` */
  showMoreLabel?: (hidden: number) => string;
  /** Text of the button that collapses the list back to `limit` events. Pass a translation for non-English UIs. @default "Show less" */
  showLessLabel?: string;
  /** Shown instead of the time for an event whose `createdAt` is not a valid date. Passed to every item. @default "Time unavailable" */
  timeUnavailableLabel?: string;
  className?: string;
}) {
  const t = useKitMessages();
  const label = labelMessageOverride === undefined ? t("Activity") : labelMessageOverride;
  const showMoreLabel = showMoreLabelMessageOverride ?? ((count: number) => t("Show {count} more", { count }));
  const earlierLabel = earlierLabelMessageOverride === undefined ? t("Earlier") : earlierLabelMessageOverride;
  const showLessLabel = showLessLabelMessageOverride === undefined ? t("Show less") : showLessLabelMessageOverride;
  const { locale } = useLocale();
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, limit);
  const hidden = Math.max(0, items.length - limit);
  const groups: { key: string; title: string; events: TimelineEvent[] }[] = [];
  const titles = { sameYear: cachedDateTimeFormat(locale, { timeZone, month: "short", day: "numeric" }), otherYear: cachedDateTimeFormat(locale, { timeZone, month: "short", day: "numeric", year: "numeric" }) };
  const today = dayKey(now, timeZone);
  const yesterday = previousDayKey(today);
  // Keep the caller's order: the recorded sequence is more authoritative than a timestamp.
  for (const event of shown) {
    const date = new Date(event.createdAt);
    const key = Number.isNaN(date.getTime()) ? "unknown" : dayKey(date, timeZone);
    const title = key === today ? relativeDayTitle(locale, 0) : key === yesterday ? relativeDayTitle(locale, -1) : key === "unknown" ? earlierLabel : (key.slice(0, 4) === today.slice(0, 4) ? titles.sameYear : titles.otherYear).format(date);
    const last = groups.at(-1);
    if (last?.key === key) last.events.push(event); else groups.push({ key, title, events: [event] });
  }
  return <div role="group" data-slot="timeline" aria-label={label} className={cn("min-w-0 flex flex-col gap-3", className)}>
    {groups.map((group, index) => <div role="group" key={`${group.key}:${index}`} aria-label={group.title}>
      <h4 className="text-xs font-medium text-foreground-tertiary">{group.title}</h4>
      <ol role="list">{group.events.map((event) => <TimelineItem key={event.id} event={event} now={now} density={density} timeZone={timeZone} timeFormat={timeFormat} timeUnavailableLabel={timeUnavailableLabel} />)}</ol>
    </div>)}
    {hidden > 0 ? <Button variant="ghost" size="xs" aria-expanded={expanded} onPress={() => setExpanded(!expanded)}>{expanded ? showLessLabel : showMoreLabel(hidden)}</Button> : null}
  </div>;
}

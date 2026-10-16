"use client";

import { Bot, Circle, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useLocale } from "react-aria";
import { cn } from "../../lib/cn";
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
   */
  trailing?: ReactNode;
  leading?: TimelineLeading;
  tone?: "default" | "warning" | "danger";
}

const dateFormatters = new Map<string, Intl.DateTimeFormat>();
const relativeFormatters = new Map<string, Intl.RelativeTimeFormat>();

/** Cached `Intl.DateTimeFormat`: building one per event is slow on long histories. Throws (uncached) for an invalid zone. */
function dateFormatter(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = dateFormatters.get(key);
  if (!formatter) { formatter = new Intl.DateTimeFormat(locale, options); dateFormatters.set(key, formatter); }
  return formatter;
}

function relativeFormatter(locale: string) {
  let formatter = relativeFormatters.get(locale);
  if (!formatter) { formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }); relativeFormatters.set(locale, formatter); }
  return formatter;
}

function relativeTime(date: Date, now: Date, locale: string) {
  const seconds = (date.getTime() - now.getTime()) / 1000;
  const magnitude = Math.abs(seconds);
  const unit = magnitude < 60 ? "second" : magnitude < 3600 ? "minute" : magnitude < 86400 ? "hour" : magnitude < 604800 ? "day" : magnitude < 2592000 ? "week" : magnitude < 31536000 ? "month" : "year";
  const divisor = { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800, month: 2592000, year: 31536000 }[unit];
  return relativeFormatter(locale).format(Math.round(seconds / divisor), unit);
}

// Day keys only need to be stable and comparable; they are never shown, so they use a fixed
// locale (Gregorian calendar, Latin digits) regardless of the Kit locale.
const KEY_LOCALE = "en-US";

/** Calendar day of `date` in `timeZone` as `YYYY-MM-DD`. */
function dayKey(date: Date, timeZone: string | undefined) {
  const parts = dateFormatter(KEY_LOCALE, { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const part = (type: string) => parts.find((entry) => entry.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/** The calendar day before `key`. Pure date arithmetic, so DST days of 23 or 25 hours cannot skew it. */
function previousDayKey(key: string) {
  const [year = 0, month = 1, day = 1] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day - 1)).toISOString().slice(0, 10);
}

/** Shared activity row for Timeline and interleaved RecordCommentStream events; use as="div" outside a list. */
export function TimelineItem({ event, as: Element = "li", now = new Date(), density = "compact", timeZone, timeFormat = "relative" }: {
  event: TimelineEvent;
  as?: "li" | "div";
  now?: Date;
  density?: "default" | "compact";
  /** IANA zone for the absolute and time-of-day text. @default the browser zone @throws RangeError for an unknown zone: there is no silent fallback. */
  timeZone?: string;
  /** "relative" ("3 hours ago") or "time" (time of day; the day heading carries the date). @default "relative" */
  timeFormat?: "relative" | "time";
}) {
  const { locale } = useLocale();
  const tone = event.tone ?? "default";
  const leading = event.leading;
  const date = new Date(event.createdAt);
  const validDate = !Number.isNaN(date.getTime());
  const absolute = validDate ? dateFormatter(locale, { timeZone, dateStyle: "medium", timeStyle: "short" }).format(date) : "Time unavailable";
  const shownTime = validDate ? (timeFormat === "time" ? dateFormatter(locale, { timeZone, timeStyle: "short" }).format(date) : relativeTime(date, now, locale)) : absolute;
  return <Element role={Element === "li" ? "listitem" : undefined} data-slot="timeline-item" data-tone={tone} className={cn("relative flex min-w-0 gap-2 border-l pl-3 text-body", density === "compact" ? "py-2" : "py-3", tone === "warning" ? "border-warning/25" : tone === "danger" ? "border-destructive/25" : "border-border-subtle")}>
    <span data-slot="timeline-marker" className={cn("mt-0.5 inline-flex size-4 shrink-0 items-center justify-center", tone === "warning" ? "text-warning" : tone === "danger" ? "text-destructive" : "text-foreground-tertiary")}>
      {leading?.kind === "avatar" ? <Avatar name={leading.name} src={leading.src} size="xs" className="size-4" /> : leading?.kind === "status" ? <StatusIcon category={leading.category} className="size-4 text-current" /> : <Icon as={leading?.kind === "bot" ? Bot : leading?.kind === "icon" ? leading.icon : Circle} className="text-current" />}
    </span>
    <div className="min-w-0 flex-1 space-y-0.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 text-foreground">{event.actor ? <><span className="font-medium">{event.actor}</span>{" "}</> : null}{event.action}</div>
        {event.trailing != null && event.trailing !== false ? <span data-slot="timeline-trailing" className="shrink-0 whitespace-nowrap tabular-nums text-body text-foreground">{event.trailing}</span> : null}
      </div>
      {event.details ? <div data-slot="timeline-details" className="space-y-1 text-xs text-foreground-secondary">{event.details}</div> : null}
      {validDate ? <Tooltip content={absolute}><Button variant="link" size="xs" className="h-auto p-0 font-normal text-foreground-tertiary"><time dateTime={event.createdAt} title={absolute} className="inline-block rounded-control text-xs text-foreground-tertiary outline-none focus-visible:ring-3 focus-visible:ring-ring/35">{shownTime}</time></Button></Tooltip> : <span className="text-xs text-foreground-tertiary">{absolute}</span>}
    </div>
  </Element>;
}

/** A compact activity list grouped by day. Use for event history; editable conversations belong in RecordCommentStream. */
export function Timeline({ items, now = new Date(), limit = 5, density = "compact", timeZone, timeFormat = "relative", "aria-label": label = "Activity", className }: {
  items: readonly TimelineEvent[];
  now?: Date;
  limit?: number;
  density?: "default" | "compact";
  /** IANA zone for day groups, "Today"/"Yesterday" and absolute times. @default the browser zone @throws RangeError for an unknown zone: there is no silent fallback. */
  timeZone?: string;
  /** "relative" ("3 hours ago") or "time" (time of day; the day heading already carries the date, for histories reviewed after the fact). @default "relative" */
  timeFormat?: "relative" | "time";
  "aria-label"?: string;
  className?: string;
}) {
  const { locale } = useLocale();
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, limit);
  const hidden = Math.max(0, items.length - limit);
  const groups: { key: string; title: string; events: TimelineEvent[] }[] = [];
  const titles = { sameYear: dateFormatter(locale, { timeZone, month: "short", day: "numeric" }), otherYear: dateFormatter(locale, { timeZone, month: "short", day: "numeric", year: "numeric" }) };
  const today = dayKey(now, timeZone);
  const yesterday = previousDayKey(today);
  // Keep the caller's order: the recorded sequence is more authoritative than a timestamp.
  for (const event of shown) {
    const date = new Date(event.createdAt);
    const key = Number.isNaN(date.getTime()) ? "unknown" : dayKey(date, timeZone);
    const title = key === today ? "Today" : key === yesterday ? "Yesterday" : key === "unknown" ? "Earlier" : (key.slice(0, 4) === today.slice(0, 4) ? titles.sameYear : titles.otherYear).format(date);
    const last = groups.at(-1);
    if (last?.key === key) last.events.push(event); else groups.push({ key, title, events: [event] });
  }
  return <div role="list" data-slot="timeline" aria-label={label} className={cn("min-w-0 space-y-3", className)}>
    {groups.map((group, index) => <section role="group" key={`${group.key}:${index}`} aria-label={group.title}>
      <h4 className="mb-1 text-xs font-medium text-foreground-tertiary">{group.title}</h4>
      <ol role="presentation">{group.events.map((event) => <TimelineItem key={event.id} event={event} now={now} density={density} timeZone={timeZone} timeFormat={timeFormat} />)}</ol>
    </section>)}
    {hidden > 0 ? <Button variant="ghost" size="xs" aria-expanded={expanded} onPress={() => setExpanded(!expanded)}>{expanded ? "Show less" : `Show ${hidden} more`}</Button> : null}
  </div>;
}

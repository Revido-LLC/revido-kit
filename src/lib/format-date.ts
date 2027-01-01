import type { DateText } from "./date-names";
import { cachedDateTimeFormat, cachedRelativeTimeFormat } from "./intl-formatters";

/**
 * How a date reads: `auto` ("3 hours ago" within the last week, then "30 Dec 2026"), `relative` ("3 weeks ago"),
 * `date`, `dateTime` ("30 Dec 2026, 14:05") or `time`.
 */
export type DateFormat = "auto" | "relative" | "date" | "dateTime" | "time";
/** A moment (`Date`, ISO text with a time, milliseconds) or a day without a time ("2026-12-30"). */
export type DateValueInput = Date | string | number;

export interface FormatDateOptions {
  /** @default "auto" */
  format?: DateFormat;
  /** BCP 47 locale. @default "en" */
  locale?: string;
  /** IANA zone. @default the zone of the browser or server. A day without a time never moves to another day. @throws RangeError for an unknown zone */
  timeZone?: string;
  /** The moment "ago" counts from. @default now */
  now?: Date | number;
}

const DAY = 86_400_000;
const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** A day without a time: it is the same day in every time zone. @internal */
export const isDayOnly = (value: DateValueInput): boolean => typeof value === "string" && DAY_ONLY.test(value);

/** The moment, or undefined when it is not a date. @internal */
export function toDate(value: DateValueInput | null | undefined): Date | undefined {
  if (value == null) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  // JavaScript turns "2026-02-31" into 3 March; that is no date here.
  if (Number.isNaN(date.getTime()) || (isDayOnly(value) && date.toISOString().slice(0, 10) !== value)) return undefined;
  return date;
}

// Day keys are compared, never shown, so they use a fixed locale: Gregorian calendar, Latin digits.
const KEY_LOCALE = "en-US";

/** Calendar day of `date` in `timeZone` as `YYYY-MM-DD`. @internal */
export function dayKey(date: Date, timeZone: string | undefined): string {
  const parts = cachedDateTimeFormat(KEY_LOCALE, { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const part = (type: string) => parts.find((entry) => entry.type === type)?.value ?? "";
  return `${part("year").padStart(4, "0")}-${part("month")}-${part("day")}`;
}

/** Whole calendar days from one day key to another. Pure date arithmetic, so days of 23 or 25 hours do not skew it. @internal */
export const daysBetween = (from: string, to: string): number => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

/**
 * "3 hours ago", "in 2 days". From a day on it counts calendar days, so Monday evening is not "yesterday" on Wednesday.
 * @internal
 */
export function relativeTime(date: Date, now: Date, locale: string, timeZone?: string): string {
  return relativeWords((date.getTime() - now.getTime()) / 1000, daysBetween(dayKey(now, timeZone), dayKey(date, timeZone)), locale);
}

/** Each unit ends where the next one starts, so nothing is "60 minutes ago" or "7 days ago". */
function relativeWords(seconds: number, days: number, locale: string): string {
  const write = (count: number, unit: Intl.RelativeTimeFormatUnit) => cachedRelativeTimeFormat(locale).format(Math.sign(seconds) * Math.round(count), unit);
  const size = Math.abs(seconds), away = Math.abs(days);
  if (Math.round(size) < 60) return write(size, "second");
  if (Math.round(size / 60) < 60) return write(size / 60, "minute");
  // The day the clocks go back has 25 hours.
  if (size < 86_400 || away === 0) return write(Math.min(size / 3600, 23), "hour");
  if (away < 7) return write(away, "day");
  if (away < 30) return write(away / 7, "week");
  const months = Math.max(1, Math.round(away / 30.44));
  return months < 12 ? write(months, "month") : write(Math.max(1, away / 365.25), "year");
}

const isEnglish = (locale: string) => new Intl.Locale(locale).language === "en";
/** The short name of a month: the app's own, or the browser's without its dot. */
function shortMonth(month: number, locale: string, names: Pick<DateText, "customMonth"> | undefined): string {
  // Every kind of English writes "Sep"; British data says "Sept".
  return names?.customMonth(month, "short") ?? cachedDateTimeFormat(isEnglish(locale) ? "en-US" : locale, { month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2000, month - 1, 1))).replace(/\.$/, "");
}

/**
 * "30 Dec 2026", and "30 Dec" without the year. English is the same everywhere, so nobody has to guess whether 5/12 is
 * May or December; other languages keep their own order.
 * @internal
 */
export function shortDate(date: Date, { locale, timeZone, names, withYear = true }: { locale: string; timeZone?: string; names?: Pick<DateText, "customMonth">; withYear?: boolean }): string {
  const [year = 0, month = 1, day = 1] = dayKey(date, timeZone).split("-").map(Number);
  if (isEnglish(locale) || names?.customMonth(month, "short")) return [day, shortMonth(month, locale, names), ...(withYear ? [year] : [])].join(" ");
  return cachedDateTimeFormat(locale, { timeZone, day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) }).format(date);
}

/** @internal */
export const timeOfDay = (date: Date, locale: string, timeZone?: string, hourCycle?: 12 | 24): string => clock(locale, { timeZone, hourCycle }).format(date);

/** How a clock reads in a language ("09:00", "9:00 AM"), or with the hours the app wants. @internal */
export const clock = (locale: string, { timeZone, hourCycle }: { timeZone?: string; hourCycle?: 12 | 24 }): Intl.DateTimeFormat =>
  // "2:00 pm" in every language: a short time keeps the two digits of a 24-hour clock.
  cachedDateTimeFormat(locale, hourCycle === 12 ? { timeZone, hour: "numeric", minute: "2-digit", hourCycle: "h12" } : { timeZone, timeStyle: "short", ...(hourCycle ? { hourCycle: "h23" } : {}) });

/** "30 Dec 2026, 14:05"; another language joins the two its own way. @internal */
export function shortDateTime(date: Date, options: Parameters<typeof shortDate>[1] & { hourCycle?: 12 | 24 }): string {
  const { locale, timeZone, names, withYear = true, hourCycle } = options;
  if (isEnglish(locale) || names?.customMonth(1, "short")) return `${shortDate(date, options)}, ${timeOfDay(date, locale, timeZone, hourCycle)}`;
  return cachedDateTimeFormat(locale, { timeZone, day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), hour: "numeric", minute: "2-digit", ...(hourCycle ? { hourCycle: hourCycle === 12 ? "h12" : "h23" } : {}) }).format(date);
}

/** When a message was sent: the time today, otherwise "2 Oct, 14:05", with the year when it is another one. @internal */
export function sentTime(date: Date, now: Date, words: Parameters<typeof shortDate>[1]): string {
  const day = dayKey(date, words.timeZone), today = dayKey(now, words.timeZone);
  return day === today ? timeOfDay(date, words.locale, words.timeZone) : shortDateTime(date, { ...words, withYear: day.slice(0, 4) !== today.slice(0, 4) });
}

/**
 * One way to write a date, for text that is not a component: an export, a title, an email. On a screen use `DateText`,
 * which also follows the app's language and keeps "3 minutes ago" up to date. Returns "" for something that is no date.
 */
export function formatDate(value: DateValueInput, options: FormatDateOptions = {}): string {
  return dateWords(value, options);
}

/** `formatDate` with the app's own month names. @internal */
export function dateWords(value: DateValueInput, { format = "auto", locale = "en", timeZone: zone, now = Date.now() }: FormatDateOptions, names?: Pick<DateText, "customMonth">): string {
  const date = toDate(value);
  if (!date) return "";
  // An empty zone, as from a field nobody filled in, is no zone. An unknown one throws: a wrong time would go unseen.
  const reader = zone || undefined;
  const isDay = isDayOnly(value);
  const timeZone = isDay ? "UTC" : reader;
  const words = { locale, timeZone, names };
  if (format === "date" || (isDay && (format === "dateTime" || format === "time"))) return shortDate(date, words);
  if (format === "dateTime") return shortDateTime(date, words);
  if (format === "time") return timeOfDay(date, locale, timeZone);
  let current = new Date(now);
  // The clock of a page ticks twice a minute and a server's may run ahead: what just happened is "now", not "in 20 seconds".
  if (!isDay && date > current && date.getTime() - current.getTime() < 60_000) current = date;
  const days = daysBetween(dayKey(current, reader), isDay ? (value as string) : dayKey(date, reader));
  if (format === "auto" && (isDay ? days > 1 || days <= -7 : date > current || days <= -7)) return shortDate(date, words);
  // A day has no hour: it is "today" until midnight, and "yesterday" the whole next day.
  if (isDay) return Math.abs(days) < 7 ? cachedRelativeTimeFormat(locale).format(days, "day") : relativeWords(days * 86_400, days, locale);
  return relativeTime(date, current, locale, reader);
}

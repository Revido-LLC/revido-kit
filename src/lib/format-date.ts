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
  /** IANA zone. @default the zone of the browser or server. A day without a time never moves to another day. */
  timeZone?: string;
  /** The moment "ago" counts from. @default now */
  now?: Date | number;
}

const DAY = 86_400_000;
const WEEK = 7 * DAY;
const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** A day without a time: it is the same day in every time zone. @internal */
export const isDayOnly = (value: DateValueInput): boolean => typeof value === "string" && DAY_ONLY.test(value);

/** The moment, or undefined when it is not a date. @internal */
export function toDate(value: DateValueInput): Date | undefined {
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

const UNITS = [["second", 1, 60], ["minute", 60, 3600], ["hour", 3600, 86_400], ["day", 86_400, 604_800], ["week", 604_800, 2_592_000], ["month", 2_592_000, 31_536_000], ["year", 31_536_000, Infinity]] as const;

/** "3 hours ago", "in 2 days". @internal */
export function relativeTime(date: Date, now: Date, locale: string): string {
  const seconds = (date.getTime() - now.getTime()) / 1000;
  const [unit, size] = UNITS.find(([, , end]) => Math.abs(seconds) < end)!;
  return cachedRelativeTimeFormat(locale).format(Math.round(seconds / size), unit);
}

const isEnglish = (locale: string) => new Intl.Locale(locale).language === "en";
const joinWithTime = (date: string, time: string) => `${date}, ${time}`;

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
export const timeOfDay = (date: Date, locale: string, timeZone?: string): string => cachedDateTimeFormat(locale, { timeZone, timeStyle: "short" }).format(date);

/** @internal */
export const shortDateTime = (date: Date, options: Parameters<typeof shortDate>[1]): string => joinWithTime(shortDate(date, options), timeOfDay(date, options.locale, options.timeZone));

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
export function dateWords(value: DateValueInput, { format = "auto", locale = "en", timeZone, now = Date.now() }: FormatDateOptions, names?: Pick<DateText, "customMonth">): string {
  const date = toDate(value);
  if (!date) return "";
  const current = new Date(now);
  const isDay = isDayOnly(value);
  const zone = isDay ? "UTC" : timeZone;
  const words = { locale, timeZone: zone, names };
  if (format === "date" || (isDay && (format === "dateTime" || format === "time"))) return shortDate(date, words);
  if (format === "dateTime") return shortDateTime(date, words);
  if (format === "time") return timeOfDay(date, locale, zone);
  if (isDay) {
    // A day has no hour: it is "today" until midnight, and "yesterday" the whole next day.
    const days = daysBetween(dayKey(current, timeZone), value as string);
    if (format === "auto" && (days > 1 || days <= -7)) return shortDate(date, words);
    return Math.abs(days) < 7 ? cachedRelativeTimeFormat(locale).format(days, "day") : relativeTime(date, new Date(date.getTime() - days * DAY), locale);
  }
  const age = current.getTime() - date.getTime();
  // A clock that runs a little ahead still says "now".
  return format === "relative" || (age > -60_000 && age < WEEK) ? relativeTime(date, current, locale) : shortDate(date, words);
}

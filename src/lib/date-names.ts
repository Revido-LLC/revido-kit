import { CalendarDate, DateFormatter } from "@internationalized/date";
import { useMemo } from "react";
import { useLocale } from "react-aria-components";
import { useKitTranslation, type KitTranslation } from "../providers/kit-messages";

type NameStyle = "long" | "short";
type DatePart = "weekday" | "day" | "month" | "year";
/** A piece of a formatted date: one field, or the text between fields. @internal */
export interface DateTextPart { type: DatePart | "literal"; value: string }

/** Reads a translated list of names ("janar, shkurt, …"); a list of the wrong length is ignored. */
function nameList(text: string | undefined, count: number): string[] | undefined {
  const names = text?.split(/[,،、]/).map((name) => name.trim());
  return names?.length === count && names.every(Boolean) ? names : undefined;
}

/** Splits "{day}.{month}.{year}" into fields and the text between them. @internal */
export function dateTemplateParts(template: string): DateTextPart[] {
  return template.split(/(\{(?:weekday|day|month|year)\})/).filter(Boolean).map((part) => {
    const field = /^\{(\w+)\}$/.exec(part)?.[1] as DatePart | undefined;
    return field ? { type: field, value: "" } : { type: "literal", value: part };
  });
}

/** Any seven days in a row: 1 January 2024 was a Monday. */
const WEEK = Array.from({ length: 7 }, (_, index) => new CalendarDate(2024, 1, index + 1));

const FIELD_VALUES = { weekday: "{weekday}", day: "{day}", month: "{month}", year: "{year}" };

/**
 * Date words for the Kit's date components. The browser's own names are used unless the app translated them in the
 * message catalog, which it has to do for languages the browser has no data for (it then shows "M12" or English).
 * @internal
 */
export function createDateText(translate: KitTranslation, locale: string) {
  const longMonths = nameList(translate("January, February, March, April, May, June, July, August, September, October, November, December"), 12);
  const shortMonths = nameList(translate("Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec"), 12);
  const longDays = nameList(translate("Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday"), 7);
  const shortDays = nameList(translate("Mon, Tue, Wed, Thu, Fri, Sat, Sun"), 7);
  const months = { long: longMonths ?? shortMonths, short: shortMonths ?? longMonths };
  const weekdays = { long: longDays ?? shortDays, short: shortDays ?? longDays };

  const native = (date: CalendarDate, options: Intl.DateTimeFormatOptions) =>
    new DateFormatter(locale, { ...options, timeZone: "UTC" }).format(date.toDate("UTC"));
  // The catalog lists the twelve Gregorian months; other calendars keep the browser's names.
  const customMonth = (value: number, style: NameStyle, calendar = "gregory"): string | undefined =>
    calendar === "gregory" ? months[style]?.[value - 1] : undefined;
  const month = (date: CalendarDate, style: NameStyle) => customMonth(date.month, style, date.calendar.identifier) ?? native(date, { month: style });
  // 0 is Monday, in the order of the catalog's list.
  const weekday = (date: CalendarDate, style: NameStyle) =>
    weekdays[style]?.[(date.toDate("UTC").getUTCDay() + 6) % 7] ?? native(date, { weekday: style });

  const parts = (template: string, date: CalendarDate, style: NameStyle): DateTextPart[] => dateTemplateParts(template).map((part) =>
    part.type === "literal" ? part
      : { type: part.type, value: part.type === "month" ? month(date, style) : part.type === "weekday" ? weekday(date, style) : String(date[part.type]) });
  const join = (list: DateTextPart[]) => list.map((part) => part.value).join("");

  const monthYearTemplate = translate("{month} {year}", FIELD_VALUES);
  const dayTemplate = translate("{weekday}, {month} {day}, {year}", FIELD_VALUES);
  const summaryTemplate = translate("{weekday}, {month} {day}", FIELD_VALUES);

  const monthYearParts = (date: CalendarDate): DateTextPart[] => {
    if (longMonths || shortMonths || monthYearTemplate) return parts(monthYearTemplate ?? "{month} {year}", date, "long");
    return new DateFormatter(locale, { month: "long", year: "numeric", timeZone: "UTC" }).formatToParts(date.toDate("UTC"))
      .map((part) => ({ type: part.type === "year" || part.type === "month" ? part.type : "literal", value: part.value }));
  };

  return {
    /** The app supplied date words, so labels React Aria builds itself have to be replaced. */
    isTranslated: Boolean(longMonths || shortMonths || longDays || shortDays || monthYearTemplate || dayTemplate),
    /** The app's own month name, when it gave one. */
    customMonth,
    /** The app's short weekday name for the browser's ("Mon" → "Hën"). */
    customWeekday: (name: string): string => {
      const date = weekdays.short ? WEEK.find((day) => native(day, { weekday: "short" }) === name) : undefined;
      return date ? weekday(date, "short") : name;
    },
    month,
    weekday,
    monthYearParts,
    /** "December 2026" */
    monthYear: (date: CalendarDate) => join(monthYearParts(date)),
    /** "December 2026" in the browser's own words, as React Aria writes it. */
    nativeMonthYear: (date: CalendarDate) => native(date, { month: "long", year: "numeric" }),
    /** "Saturday, December 5, 2026" in the browser's own words, as React Aria writes it. */
    nativeDay: (date: CalendarDate) => native(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    /** "Saturday, December 5, 2026" */
    day: (date: CalendarDate) => longMonths || shortMonths || longDays || shortDays || dayTemplate
      ? join(parts(dayTemplate ?? "{weekday}, {month} {day}, {year}", date, "long"))
      : native(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    /** "Sat, Dec 5" */
    summary: (date: CalendarDate) => longMonths || shortMonths || longDays || shortDays || summaryTemplate
      ? join(parts(summaryTemplate ?? "{weekday}, {month} {day}", date, "short"))
      : native(date, { weekday: "short", day: "numeric", month: "short" }),
    /** Field order and separators of a typed date, when the app gave a pattern that names each field once. */
    numericPattern: (() => {
      const template = translate("{month}/{day}/{year}", FIELD_VALUES);
      const list = template === undefined ? undefined : dateTemplateParts(template);
      const fields = list?.flatMap((part) => part.type === "literal" ? [] : [part.type]).sort().join();
      return fields === "day,month,year" ? list : undefined;
    })(),
  };
}

/** @internal */
export type DateText = ReturnType<typeof createDateText>;

/** Date words in the reader's language, with the app's translations first. @internal */
export function useDateText(): DateText {
  const translate = useKitTranslation();
  const { locale } = useLocale();
  return useMemo(() => createDateText(translate, locale), [translate, locale]);
}

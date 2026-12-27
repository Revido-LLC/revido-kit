import { dateTemplateParts, type DateText, type DateTextPart } from "../../lib/date-names";
import { cachedDateTimeFormat } from "../../lib/intl-formatters";

export type DisplayFormat = "numeric" | "month-day" | "day-month";
type DateFields = { year: number; month: number; day: number };
type Field = keyof DateFields;

/** The one description of a formatted date: field order and separators, "26 Sep, 2026" or "Sep 26th, 2026". */
const LAYOUTS = {
  "day-month": dateTemplateParts("{day} {month}, {year}"),
  "month-day": dateTemplateParts("{month} {day}, {year}"),
};

/** Parts of a formatted date in display order: a field or a literal separator. Text and segments both follow it. */
export function displayLayout(format: Exclude<DisplayFormat, "numeric">): readonly DateTextPart[] {
  return LAYOUTS[format];
}

/** One field as displayed: the short month name, the day (with its English ordinal in `month-day`), the year. */
export function displayField(field: Field, value: number, format: Exclude<DisplayFormat, "numeric">, locale: string, dateText?: DateText): string {
  if (field === "month") {
    const custom = dateText?.customMonth(value, "short");
    if (custom) return custom;
    const name = cachedDateTimeFormat(locale, { month: "short", timeZone: "UTC" })
      .format(new Date(Date.UTC(2000, value - 1, 1)))
      .replace(/\.$/, "");
    return new Intl.Locale(locale).language === "en" && name === "Sept" ? "Sep" : name;
  }
  if (field === "day" && format === "month-day" && new Intl.Locale(locale).language === "en") {
    const suffixes: Partial<Record<Intl.LDMLPluralRule, string>> = { one: "st", two: "nd", few: "rd", other: "th" };
    return `${value}${suffixes[new Intl.PluralRules(locale, { type: "ordinal" }).select(value)] ?? "th"}`;
  }
  return String(value);
}

export function formatDisplayDate(date: DateFields, format: Exclude<DisplayFormat, "numeric">, locale: string, dateText?: DateText): string {
  return displayLayout(format).map((part) => part.type === "literal" ? part.value : displayField(part.type as Field, date[part.type as Field], format, locale, dateText)).join("");
}

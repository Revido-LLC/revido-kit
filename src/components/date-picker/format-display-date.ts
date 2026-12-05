export type DisplayFormat = "numeric" | "month-day" | "day-month";

/** Short month name ("Sep") for a 1-based Gregorian month, without the trailing dot some locales add. */
export function displayMonth(month: number, locale: string): string {
  const name = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" })
    .format(new Date(Date.UTC(2000, month - 1, 1)))
    .replace(/\.$/, "");
  return new Intl.Locale(locale).language === "en" && name === "Sept" ? "Sep" : name;
}

/** English ordinal suffix for a day ("st", "nd", "rd", "th"); empty in every other language. */
export function displayOrdinalSuffix(day: number, locale: string): string {
  if (new Intl.Locale(locale).language !== "en") return "";
  const suffixes: Partial<Record<Intl.LDMLPluralRule, string>> = { one: "st", two: "nd", few: "rd", other: "th" };
  return suffixes[new Intl.PluralRules(locale, { type: "ordinal" }).select(day)] ?? "th";
}

export function formatDisplayDate(
  date: { year: number; month: number; day: number },
  format: Exclude<DisplayFormat, "numeric">,
  locale: string,
): string {
  const month = displayMonth(date.month, locale);
  if (format === "day-month") return `${date.day} ${month}, ${date.year}`;
  return `${month} ${date.day}${displayOrdinalSuffix(date.day, locale)}, ${date.year}`;
}

export type DisplayFormat = "numeric" | "month-day" | "day-month";

export function formatDisplayDate(
  date: { year: number; month: number; day: number },
  format: Exclude<DisplayFormat, "numeric">,
  locale: string,
): string {
  const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" })
    .format(new Date(Date.UTC(date.year, date.month - 1, date.day)))
    .replace(/\.$/, "");
  const displayMonth = new Intl.Locale(locale).language === "en" && month === "Sept" ? "Sep" : month;

  if (format === "day-month") {
    return `${date.day} ${displayMonth}, ${date.year}`;
  }

  const suffixes: Partial<Record<Intl.LDMLPluralRule, string>> = { one: "st", two: "nd", few: "rd", other: "th" };
  const suffix =
    new Intl.Locale(locale).language === "en"
      ? suffixes[new Intl.PluralRules(locale, { type: "ordinal" }).select(date.day)] ?? "th"
      : "";

  return `${displayMonth} ${date.day}${suffix}, ${date.year}`;
}

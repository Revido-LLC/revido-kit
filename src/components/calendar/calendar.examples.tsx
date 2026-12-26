"use client";

import { getLocalTimeZone, parseDate, today } from "@internationalized/date";
import { I18nProvider } from "react-aria-components";
import { defineExamples } from "../../lib/examples";
import { Calendar, RangeCalendar } from "./calendar";

const MODES = ["single", "range"] as const;
const MONTHS = ["1", "2"] as const;

export const { meta, examples } = defineExamples(
  {
    component: "Calendar",
    category: "forms",
    status: "stable",
    description:
      "Month grid for one date or a range; click the title to jump months and years, quick-range presets and side-by-side months for periods.",
    whenToUse: [
      "Inline date picking where the calendar is the main input (scheduling, availability).",
      "Reporting periods: RangeCalendar with `presets` and `visibleMonths={2}`.",
    ],
    whenNotToUse: ["Dates inside forms — use DatePicker / DateRangePicker (they open this in a popover)."],
    keyboard: [
      "Arrows — day / week",
      "Page Up / Page Down — month",
      "Home / End — week edges",
      "Enter — select",
      "Esc — leave the month / year picker",
    ],
    tokens: [
      "primary",
      "primary-foreground",
      "primary-subtle",
      "primary-text",
      "background-hover",
      "background-selected",
      "foreground-tertiary",
      "foreground-quaternary",
      "border-subtle",
      "radius-button",
      "radius-pill",
    ],
    subcomponents: ["RangeCalendar"],
    related: ["DatePicker", "DateRangePicker"],
    preview: () => (
      <I18nProvider locale="en-US">
        <Calendar aria-label="Due date" defaultValue={parseDate("2026-10-10")} showFooter={false} />
      </I18nProvider>
    ),
    controls: {
      mode: { type: "select", options: MODES, default: "single" },
      visibleMonths: { type: "select", options: MONTHS, default: "1", description: "Months side by side" },
      presets: { type: "boolean", default: false, description: "Quick ranges (range mode)" },
      showFooter: { type: "boolean", default: true, description: "Summary + Today" },
      locale: { type: "select", options: ["en-GB", "en-US", "nl-NL"], default: "en-US" },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ mode, visibleMonths, presets, showFooter, locale, disabled }) => {
      const months = Number(visibleMonths) as 1 | 2;
      const now = today(getLocalTimeZone());
      return (
        <I18nProvider locale={locale}>
          {mode === "range" ? (
            <RangeCalendar
              aria-label="Period"
              defaultValue={{ start: now.subtract({ days: 6 }), end: now }}
              visibleMonths={months}
              presets={presets}
              showFooter={showFooter}
              isDisabled={disabled}
            />
          ) : (
            <Calendar
              aria-label="Date"
              defaultValue={now}
              visibleMonths={months}
              showFooter={showFooter}
              isDisabled={disabled}
            />
          )}
        </I18nProvider>
      );
    },
    playgroundCode: ({ mode, visibleMonths, presets, showFooter }) => {
      const props = [
        visibleMonths !== "1" ? `visibleMonths={${visibleMonths}}` : null,
        mode === "range" && presets ? "presets" : null,
        showFooter ? null : "showFooter={false}",
      ]
        .filter(Boolean)
        .join(" ");
      return mode === "range"
        ? `<RangeCalendar aria-label="Period" value={range} onChange={setRange}${props ? ` ${props}` : ""} />`
        : `<Calendar aria-label="Date" value={date} onChange={setDate}${props ? ` ${props}` : ""} />`;
    },
  },
  [
    {
      name: "Single date (nl-NL)",
      description: "Today has a cobalt number and dot, or an inner ring when selected; Monday starts the week in nl-NL.",
      render: () => (
        <I18nProvider locale="nl-NL">
          <Calendar aria-label="Due date" defaultValue={today(getLocalTimeZone())} />
        </I18nProvider>
      ),
      code: `<Calendar aria-label="Due date" value={date} onChange={setDate} />`,
    },
    {
      name: "Jump to a month or year",
      description: "Click the month/year title, then the year in the month picker header. Picking a year opens its months; Esc goes back to the days.",
      render: () => <Calendar aria-label="Start date" defaultFocusedValue={parseDate("2026-10-10")} />,
      code: `<Calendar aria-label="Start date" value={date} onChange={setDate} />`,
    },
    {
      name: "Range with presets",
      description: "Two months side by side, quick ranges on the left; the band previews while you hover after the first click.",
      render: () => (
        <RangeCalendar
          aria-label="Reporting period"
          visibleMonths={2}
          presets
          defaultValue={{ start: parseDate("2026-10-05"), end: parseDate("2026-10-16") }}
        />
      ),
      code: `<RangeCalendar aria-label="Reporting period" visibleMonths={2} presets value={range} onChange={setRange} />
// Your own (translated) presets:
<RangeCalendar presets={[{ label: "Deze week", range: (t) => ({ start: startOfWeek(t, "nl-NL"), end: t }) }]} />`,
    },
    {
      name: "Constraints",
      description: "`minValue` and `isDateUnavailable` (weekends struck through); months before the minimum are disabled in the month picker.",
      render: () => (
        <Calendar
          aria-label="Delivery"
          defaultFocusedValue={parseDate("2026-10-10")}
          minValue={parseDate("2026-10-06")}
          isDateUnavailable={(date) => {
            const day = new Date(date.year, date.month - 1, date.day).getDay();
            return day === 0 || day === 6;
          }}
        />
      ),
      code: `<Calendar minValue={today(tz)} isDateUnavailable={(d) => isWeekend(d, locale)} />`,
    },

    {
      name: "Project start date",
      description: "Keep the calendar open on the page when choosing a date is the main task.",
      render: () => <Calendar aria-label="Project start date" />,
      code: `<Calendar aria-label="Project start date" />`,
    },
    {
      name: "Time off dates",
      description: "Leave the range calendar open when people compare several start and end dates.",
      render: () => <RangeCalendar aria-label="Time off dates" />,
      code: `<RangeCalendar aria-label="Time off dates" />`,
    },
  ],
);

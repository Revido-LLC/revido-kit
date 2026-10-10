import { getLocalTimeZone, parseDate, today } from "@internationalized/date";
import { I18nProvider } from "react-aria-components";
import { defineExamples } from "../../lib/examples";
import { Calendar, RangeCalendar } from "./calendar";

export const { meta, examples } = defineExamples(
  {
    component: "Calendar",
    category: "forms",
    status: "stable",
    description: "Month grid for one date; locale-aware week start, cobalt today marker and selection. RangeCalendar picks a period.",
    whenToUse: ["Inline date picking where the calendar is the main input (scheduling, availability)."],
    whenNotToUse: ["Dates inside forms — use DatePicker / DateRangePicker (they open this in a popover)."],
    keyboard: ["Arrows — day / week", "Page Up / Page Down — month", "Home / End — week edges", "Enter — select"],
    tokens: ["primary", "primary-foreground", "primary-subtle", "primary-text", "background-hover", "foreground-tertiary", "radius-control"],
    subcomponents: ["RangeCalendar"],
    related: ["DatePicker", "DateRangePicker"],
    controls: {
      locale: { type: "select", options: ["en-GB", "en-US", "nl-NL"], default: "nl-NL" },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ locale, disabled }) => (
      <I18nProvider locale={locale}>
        <Calendar aria-label="Date" defaultValue={today(getLocalTimeZone())} isDisabled={disabled} />
      </I18nProvider>
    ),
  },
  [
    {
      name: "Single date",
      description: "Today is cobalt with a dot; Monday starts the week in nl-NL.",
      render: () => (
        <I18nProvider locale="nl-NL">
          <Calendar aria-label="Due date" defaultValue={today(getLocalTimeZone())} />
        </I18nProvider>
      ),
      code: `<Calendar aria-label="Due date" value={date} onChange={setDate} />`,
    },
    {
      name: "Range",
      render: () => (
        <RangeCalendar
          aria-label="Sprint"
          defaultValue={{ start: parseDate("2026-10-05"), end: parseDate("2026-10-16") }}
        />
      ),
      code: `<RangeCalendar aria-label="Sprint" value={range} onChange={setRange} />`,
    },
    {
      name: "Constraints",
      description: "`minValue` and `isDateUnavailable` (weekends struck through).",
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
  ],
);

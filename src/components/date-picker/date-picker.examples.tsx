import { parseDate } from "@internationalized/date";
import { I18nProvider } from "react-aria-components";
import { defineExamples } from "../../lib/examples";
import { DatePicker, DateRangePicker } from "./date-picker";

const SIZES = ["md", "compact"] as const;

export const { meta, examples } = defineExamples(
  {
    component: "DatePicker",
    category: "forms",
    status: "stable",
    description: "Date field with typeable, locale-ordered segments and a calendar popover. DateRangePicker does periods.",
    whenToUse: ["Dates in forms and filters (due date, invoice date).", "Periods — DateRangePicker."],
    whenNotToUse: ["An always-visible month — use Calendar.", "Relative choices (“Next week”) — use Select."],
    keyboard: ["↑ / ↓ — change segment", "Type digits — fill segment", "← / → — move between segments", "Alt + ↓ — open calendar"],
    tokens: ["background-raised", "input", "primary", "popover", "shadow-popover", "radius-control", "size-control"],
    subcomponents: ["DateRangePicker"],
    related: ["Calendar", "RangeCalendar"],
    controls: {
      size: { type: "select", options: SIZES, default: "md" },
      locale: { type: "select", options: ["en-GB", "en-US", "nl-NL"], default: "nl-NL" },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ size, locale, disabled }) => (
      <I18nProvider locale={locale}>
        <DatePicker
          label="Due date"
          defaultValue={parseDate("2026-10-10")}
          size={size as (typeof SIZES)[number]}
          isDisabled={disabled}
        />
      </I18nProvider>
    ),
  },
  [
    {
      name: "Date (nl-NL)",
      render: () => (
        <I18nProvider locale="nl-NL">
          <DatePicker label="Vervaldatum" defaultValue={parseDate("2026-10-10")} description="dd-mm-jjjj" />
        </I18nProvider>
      ),
      code: `<DatePicker label="Due date" value={date} onChange={setDate} />`,
    },
    {
      name: "Range",
      render: () => (
        <DateRangePicker
          label="Reporting period"
          defaultValue={{ start: parseDate("2026-10-01"), end: parseDate("2026-10-31") }}
        />
      ),
      code: `<DateRangePicker label="Reporting period" value={range} onChange={setRange} />`,
    },
    {
      name: "Compact and invalid",
      render: () => (
        <div className="flex flex-wrap items-start gap-4">
          <DatePicker aria-label="Start" size="compact" />
          <DatePicker label="Deadline" isInvalid errorMessage="Pick a date after the start." />
        </div>
      ),
      code: `<DatePicker aria-label="Start" size="compact" />
<DatePicker label="Deadline" minValue={start} errorMessage="Pick a date after the start." />`,
    },
  ],
);

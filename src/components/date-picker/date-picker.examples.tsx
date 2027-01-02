"use client";

import { parseDate } from "@internationalized/date";
import { I18nProvider } from "react-aria-components";
import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { DatePicker, DateRangePicker } from "./date-picker";
import RangeFormats from "./date-range-picker.recipe";
import { parseDateTime } from "./index";

const SIZES = ["md", "compact"] as const;
const DISPLAY_FORMATS = ["numeric", "month-day", "day-month"] as const;
export const { meta, examples } = defineExamples(
  {
    component: "DatePicker",
    category: "forms",
    status: "stable",
    description: "Date field with typeable, locale-ordered segments and a calendar popover. DateRangePicker does periods.",
    whenToUse: ["Dates in forms and filters (due date, invoice date).", "Periods — DateRangePicker."],
    whenNotToUse: ["An always-visible month — use Calendar.", "Relative choices (“Next week”) — use Select."],
    keyboard: ["Ghost: Enter / Space / ↓ — open calendar and date fields", "↑ / ↓ — change segment", "Type digits — fill segment", "← / → — move between segments", "Enter in popover fields — done", "Escape — close and return focus", "Outline: Alt + ↓ — open calendar"],
    tokens: ["background-raised", "input", "primary", "popover", "shadow-popover", "radius-control", "size-control"],
    subcomponents: ["DateRangePicker"],
    subcomponentPreviews: {DateRangePicker: "Range display formats"},
    related: ["Calendar", "RangeCalendar"],
    preview: () => (
      <I18nProvider locale="en-US">
        <DatePicker aria-label="Due date" size="compact" displayFormat="month-day" defaultValue={parseDate("2026-10-10")} />
      </I18nProvider>
    ),
    controls: {
      size: { type: "select", options: SIZES, default: "md" },
      displayFormat: { type: "select", options: DISPLAY_FORMATS, default: "numeric" },
      locale: { type: "select", options: ["en-GB", "en-US", "nl-NL"], default: "en-US" },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ size, displayFormat, locale, disabled }) => (
      <I18nProvider locale={locale}>
        <DatePicker
          label="Due date"
          defaultValue={parseDate("2026-10-10")}
          size={size as (typeof SIZES)[number]}
          displayFormat={displayFormat as (typeof DISPLAY_FORMATS)[number]}
          isDisabled={disabled}
        />
      </I18nProvider>
    ),
  },
  [
    {
      name: "Dates and local timestamps",
      description: "CalendarDateTime supplies time segments with minute granularity. Keep existing timestamp-to-local conversion in the app; use numeric display to retain the visible time.",
      render: () => (
        <div className="flex w-full max-w-sm flex-col gap-4"><I18nProvider locale="nl-NL">
          <DatePicker label="Due date" defaultValue={parseDate("2026-10-10")} description="Day, month, year" />
        </I18nProvider><I18nProvider locale="en-US"><DatePicker label="Introduction at" defaultValue={parseDateTime("2026-10-10T14:30")} granularity="minute" hourCycle={24} /></I18nProvider></div>
      ),
      code: `import { DatePicker, parseDateTime, type CalendarDateTime } from "@revido/kit";
// Preserve the app's timestamp ↔ local conversion; parseDateTime accepts no timezone suffix.
const value: CalendarDateTime | null = localValue ? parseDateTime(localValue) : null;
<DatePicker label="Introduction at" value={value} granularity="minute" hourCycle={24}
  onChange={(next) => persistLocalDateTime(next?.toString() ?? null)} />`,
    },
    {
      name: "Display formats",
      description: "The field keeps this format while you edit it: the day, month name and year segments stay in the same order with the same separators, so focusing it never reflows the date. The calendar button always sits at the far end.",
      render: () => (
        <I18nProvider locale="en-US">
          <ExampleMatrix label="DatePicker formats and sizes" rows={DISPLAY_FORMATS} columns={SIZES}
            renderCell={(displayFormat, size) => <DatePicker aria-label={`${displayFormat} ${size}`} displayFormat={displayFormat} size={size} defaultValue={parseDate("2026-09-26")} />} />
        </I18nProvider>
      ),
      code: `<DatePicker label="Due" displayFormat="month-day" defaultValue={parseDate("2026-09-26")} />`,
    },
    {
      name: "Range",
      description: "Shows range with DatePicker. Use it for dates in forms and filters (due date, invoice date).",
      render: () => (
        <DateRangePicker
          label="Reporting period"
          defaultValue={{ start: parseDate("2026-10-01"), end: parseDate("2026-10-31") }}
        />
      ),
      code: `<DateRangePicker label="Reporting period" value={range} onChange={setRange} />`,
    },
    {
      name: "Range display formats",
      description: "Switch between numeric, month-first, and day-first display while keeping the selected period.",
      recipeFile: "date-range-picker.recipe.tsx",
      render: () => <RangeFormats />,
      code: '<DateRangePicker label="Reporting period" value={range} onChange={setRange} displayFormat="day-month" />',
    },
    {
      name: "Compact and invalid",
      description: "Shows compact and invalid with DatePicker. Use it for dates in forms and filters (due date, invoice date).",
      render: () => (
        <ExampleMatrix label="DatePicker states" rows={["Compact", "Invalid"] as const} columns={["Date"] as const}
          renderCell={(state) => state === "Compact" ? <DatePicker aria-label="Start" size="compact" /> : <DatePicker label="Deadline" isInvalid errorMessage="Pick a date after the start." />} />
      ),
      code: `<DatePicker aria-label="Start" size="compact" />
<DatePicker label="Deadline" minValue={start} errorMessage="Pick a date after the start." />`,
    },

    {
      name: "Report period",
      description: "Say what the range affects in the description, so people know what will change.",
      render: () => <DateRangePicker label="Report period" description="Applies to every chart on this page." />,
      code: `<DateRangePicker label="Report period" description="Applies to every chart on this page." />`,
    },
    { name: "Ghost rail values", description: "Press the value to open date fields above the calendar. Clear or Done closes the popover; Escape returns focus.", render: () => <div className="flex flex-col gap-2"><DatePicker aria-label="QA due" variant="ghost" emptyLabel="Add date" size="compact" suffix={<span className="text-2xs text-foreground-tertiary">Auto</span>} /><DateRangePicker aria-label="Dates" variant="ghost" size="compact" /></div>, code: '<DatePicker aria-label="QA due" variant="ghost" emptyLabel="Add date" size="compact" suffix={<span className="text-2xs text-foreground-tertiary">Auto</span>} />\n<DateRangePicker aria-label="Dates" variant="ghost" size="compact" />' },
  ],
);

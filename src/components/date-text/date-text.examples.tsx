"use client";

import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import type { DateFormat } from "../../lib/format-date";
import { DateText } from "./date-text";

const FORMATS = ["auto", "relative", "date", "dateTime", "time"] as const satisfies readonly DateFormat[];
const NOW = new Date("2026-12-30T14:05:00Z");
const MOMENTS = [
  { label: "This morning", value: "2026-12-30T11:00:00Z" },
  { label: "Three days ago", value: "2026-12-27T09:30:00Z" },
  { label: "Last month", value: "2026-11-18T16:20:00Z" },
];

export const { meta, examples } = defineExamples(
  {
    component: "DateText",
    samples: {
      DateText: `<DateText value="2026-10-12T09:30:00Z" format="dateTime" timeZone="Europe/Amsterdam" />`,
    },
    category: "data-display",
    status: "stable",
    description: "A date or time as text: \"3 hours ago\" within the last week, then \"30 Dec 2026\". formatDate gives the same words outside a component.",
    whenToUse: ["Every date in a table, list, card or record: created, updated, due, paid.", "\"2026-12-30\" without a time, such as a due date: it stays the same day in every time zone."],
    whenNotToUse: ["Choosing a date — use DatePicker.", "A history of events — use Timeline, which groups them by day."],
    keyboard: ["Adds no focus stop. The full date is in the title and in the time element's dateTime."],
    tokens: ["foreground-tertiary"],
    related: ["DatePicker", "Timeline", "Amount"],
    preview: () => <p className="text-body text-foreground">Updated <DateText value="2026-12-30T11:00:00Z" now={NOW} timeZone="UTC" /></p>,
    controls: {
      value: { type: "text", default: "2026-12-30T11:00:00Z", description: "ISO text, or a day such as 2026-12-30" },
      format: { type: "select", options: FORMATS, default: "auto" },
    },
    playground: ({ value, format }) => <DateText value={value} format={format as DateFormat} now={NOW} timeZone="UTC" />,
    playgroundCode: ({ format }) => `<DateText value={task.updatedAt}${format === "auto" ? "" : ` format="${format}"`} />`,
  },
  [
    {
      name: "Formats",
      description: "`auto` counts within the last week and then writes the date. The other formats never switch.",
      render: () => (
        <ExampleMatrix
          label="DateText formats"
          rows={FORMATS}
          columns={MOMENTS}
          rowHeading="format"
          columnLabel={({ label }) => label}
          renderCell={(format, { value }) => <DateText value={value} format={format} now={NOW} timeZone="UTC" />}
        />
      ),
      code: `<DateText value={task.updatedAt} />
<DateText value={invoice.sentAt} format="dateTime" timeZone={project.timeZone} />`,
    },
    {
      name: "No date",
      description: "A missing date is a dash that a screen reader hears as \"No date\". Say more with `fallback`.",
      render: () => (
        <div className="flex flex-col gap-2 text-body text-foreground">
          <span>Paid: <DateText value={null} /></span>
          <span>Due: <DateText value={null} fallback="Not planned yet" /></span>
        </div>
      ),
      code: `<DateText value={invoice.paidAt} />
<DateText value={task.dueDate} fallback="Not planned yet" />`,
    },
  ],
);

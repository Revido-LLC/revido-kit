"use client";

import { I18nProvider } from "react-aria-components";
import { defineExamples } from "../../lib/examples";
import { parseTime, TimeField } from "./index";

const GRANULARITIES = ["hour", "minute", "second"] as const;
const HOUR_CYCLES = ["12", "24"] as const;
const SIZES = ["sm", "md", "lg"] as const;

export const { meta, examples } = defineExamples(
  {
    component: "TimeField",
    samples: {
      TimeField: `<TimeField label="Start time" description="In your own time zone" />`,
    },
    category: "forms",
    status: "beta",
    description: "A labelled time-of-day field with editable hour, minute and second segments.",
    whenToUse: [
      "A clock time in a form: opening hours, an appointment, a reminder.",
      "Editing just the time part of a value the app owns.",
    ],
    whenNotToUse: [
      "A date with a time — use DatePicker with `granularity`.",
      "A duration or elapsed time — use NumberField with a unit.",
    ],
    keyboard: [
      "↑ / ↓ — change the focused segment",
      "Type digits — fill a segment",
      "← / → — move between segments",
    ],
    tokens: ["background-control", "input", "primary", "radius-control", "control-height-md"],
    related: ["DatePicker", "NumberField"],
    preview: () => (
      <I18nProvider locale="en-US">
        <TimeField label="Starts at" defaultValue={parseTime("09:30")} />
      </I18nProvider>
    ),
    controls: {
      granularity: { type: "select", options: GRANULARITIES, default: "minute" },
      hourCycle: { type: "select", options: HOUR_CYCLES, default: "12" },
      size: { type: "select", options: SIZES, default: "md" },
    },
    playground: ({ granularity, hourCycle, size }) => (
      <I18nProvider locale="en-US">
        <TimeField
          label="Starts at"
          defaultValue={parseTime("09:30")}
          granularity={granularity as (typeof GRANULARITIES)[number]}
          hourCycle={Number(hourCycle) as 12 | 24}
          size={size as (typeof SIZES)[number]}
        />
      </I18nProvider>
    ),
  },
  [
    {
      name: "Labelled time",
      description: "A visible label, an optional description and the editable segments. `parseTime`, also from `@revido/kit`, makes the value from a text such as `09:30`.",
      render: () => (
        <I18nProvider locale="en-US">
          <TimeField label="Starts at" description="Local time with a hint under the field." defaultValue={parseTime("09:30")} />
        </I18nProvider>
      ),
      code: `const [time, setTime] = useState<Time | null>(parseTime("09:30"));

<TimeField label="Starts at" description="Local time" value={time} onChange={setTime} />`,
    },
    {
      name: "Granularity",
      description: "Show only the hour, the hour and minute (default), or seconds too.",
      render: () => (
        <I18nProvider locale="en-US">
          <div className="flex flex-col gap-3">
            {GRANULARITIES.map((granularity) => (
              <TimeField key={granularity} label={granularity} granularity={granularity} defaultValue={parseTime("14:30:15")} />
            ))}
          </div>
        </I18nProvider>
      ),
      code: `<TimeField label="Hour" granularity="hour" value={time} onChange={setTime} />
<TimeField label="Minute" granularity="minute" value={time} onChange={setTime} />
<TimeField label="Second" granularity="second" value={time} onChange={setTime} />`,
    },
    {
      name: "24-hour clock and sizes",
      description: "`hourCycle={24}` removes the day period; `size` follows the shared control heights.",
      render: () => (
        <I18nProvider locale="en-US">
          <div className="flex flex-col gap-3">
            <TimeField label="24-hour" hourCycle={24} defaultValue={parseTime("14:30")} />
            {SIZES.map((size) => (
              <TimeField key={size} label={`Size ${size}`} size={size} defaultValue={parseTime("09:30")} />
            ))}
          </div>
        </I18nProvider>
      ),
      code: `<TimeField label="Starts at" hourCycle={24} value={time} onChange={setTime} />
<TimeField label="Compact" size="sm" value={time} onChange={setTime} />`,
    },
    {
      name: "Invalid",
      description: "`isInvalid` with `errorMessage` keeps the message tied to the field through `aria-describedby`.",
      render: () => (
        <I18nProvider locale="en-US">
          <TimeField label="Starts at" isInvalid errorMessage="Pick a time within opening hours." defaultValue={parseTime("23:00")} />
        </I18nProvider>
      ),
      code: `<TimeField label="Starts at" isInvalid errorMessage="Pick a time within opening hours." value={time} onChange={setTime} />`,
    },
  ],
);

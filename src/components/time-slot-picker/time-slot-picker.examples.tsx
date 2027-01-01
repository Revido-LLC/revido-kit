"use client";

import { parseDate, type CalendarDate } from "@internationalized/date";
import { CalendarX } from "lucide-react";
import { useState } from "react";
import { I18nProvider } from "react-aria-components";
import { defineExamples } from "../../lib/examples";
import { Calendar } from "../calendar/calendar";
import { Card } from "../card/card";
import { EmptyState } from "../empty-state/empty-state";
import { TimeSlotPicker, type TimeSlot } from "./time-slot-picker";

const ZONE = "Europe/Amsterdam";
/** Half hours from 09:00 to 17:00 in Amsterdam, where it is winter time (UTC+1). */
const slotsOn = (day: string, from = 8, count = 16): TimeSlot[] =>
  Array.from({ length: count }, (_, index) => ({ start: new Date(Date.parse(`${day}T00:00:00Z`) + (from * 60 + index * 30) * 60_000).toISOString() }));
const DAY = slotsOn("2026-01-12");
const FEW = DAY.slice(0, 6);
const PLACES = [2, 5, 0, 1, 3, 8];

function Booking() {
  const [day, setDay] = useState<CalendarDate>(parseDate("2026-01-12"));
  const [slot, setSlot] = useState<string | null>(null);
  const isWeekend = [0, 6].includes(day.toDate("UTC").getUTCDay());
  return (
    <Card padding="lg" className="w-(--size-step-192) max-w-full">
      <div className="flex flex-col gap-6 sm:flex-row">
        <Calendar className="self-center sm:self-start" aria-label="Day" timeZone={ZONE} value={day} onChange={(next) => { setDay(next); setSlot(null); }} showFooter={false} />
        <TimeSlotPicker
          className="flex-1"
          label="Time"
          description="Times are in Amsterdam time."
          timeZone={ZONE}
          slots={isWeekend ? [] : slotsOn(day.toString()).filter((_, index) => (index + day.day) % 4 !== 0)}
          value={slot}
          onChange={setSlot}
          emptyState={<EmptyState density="compact" icon={CalendarX} title="No times this day" actionLabel="Next free day" actionVariant="secondary" onAction={() => setDay(day.add({ days: day.toDate("UTC").getUTCDay() === 6 ? 2 : 1 }))} />}
        />
      </div>
    </Card>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "TimeSlotPicker",
    samples: {
      TimeSlotPicker: `<TimeSlotPicker label="Choose a time" slots={[{ start: "2026-10-12T09:00:00Z" }, { start: "2026-10-12T14:30:00Z" }]} timeZone="Europe/Amsterdam" />`,
    },
    category: "forms",
    status: "beta",
    description: "Choose one free time of a day from a grid of times.",
    whenToUse: ["Booking an appointment, a call or a delivery at one of the free times.", "Beside or under a Calendar, for the chosen day."],
    whenNotToUse: ["Any time of day — use TimeField.", "A date with a time in a form — use DatePicker with `granularity`.", "Setting when somebody can be booked — use WeeklyHoursEditor."],
    keyboard: ["Tab — go to the chosen time, or the first one", "Arrow keys — move and choose"],
    tokens: ["primary", "primary-foreground", "input", "background-control", "radius-control", "control-height-md"],
    related: ["Calendar", "TimeField", "WeeklyHoursEditor"],
    preview: () => <I18nProvider locale="en-GB"><div className="w-(--size-step-80) max-w-full"><TimeSlotPicker label="Time" timeZone={ZONE} slots={DAY.slice(0, 9)} defaultValue={String(DAY[2]!.start)} /></div></I18nProvider>,
    controls: {
      hourCycle: { type: "select", options: ["12", "24"], default: "24" },
      isGrouped: { type: "boolean", default: true },
      isLoading: { type: "boolean", default: false },
      isDisabled: { type: "boolean", default: false },
    },
    playground: ({ hourCycle, ...props }) => <div className="w-(--size-step-96) max-w-full"><TimeSlotPicker label="Time" timeZone={ZONE} slots={DAY} hourCycle={Number(hourCycle) as 12 | 24} {...props} /></div>,
  },
  [
    {
      name: "Beside a calendar",
      description: "The app gives the free times of the chosen day. From nine times on they are split in morning, afternoon and evening. A day without times says so and leads to the next one.",
      render: () => <I18nProvider locale="en-GB"><Booking /></I18nProvider>,
      code: `<Calendar aria-label="Day" timeZone="Europe/Amsterdam" value={day} onChange={setDay} showFooter={false} />
<TimeSlotPicker
  label="Time"
  description="Times are in Amsterdam time."
  timeZone="Europe/Amsterdam"
  slots={freeTimes.map((start) => ({ start }))}
  value={slot}
  onChange={setSlot}
  emptyState={<EmptyState density="compact" icon={CalendarX} title="No times this day" actionLabel="Next free day" onAction={goToNextFreeDay} />}
/>`,
    },
    {
      name: "A line under the time",
      description: "`description` says what is different about a time. `isDisabled` keeps a full one in sight.",
      render: () => (
        <I18nProvider locale="en-GB">
          <div className="w-(--size-step-120) max-w-full">
            <TimeSlotPicker
              label="Workshop"
              timeZone={ZONE}
              slots={FEW.map((slot, index) => ({ ...slot, description: PLACES[index] === 0 ? "Full" : PLACES[index] === 1 ? "1 place left" : `${PLACES[index]} places left`, isDisabled: PLACES[index] === 0 }))}
            />
          </div>
        </I18nProvider>
      ),
      code: `<TimeSlotPicker
  label="Workshop"
  slots={sessions.map(({ id, start, places }) => ({ id, start, description: places ? \`\${places} places left\` : "Full", isDisabled: places === 0 }))}
  value={sessionId}
  onChange={setSessionId}
/>`,
    },
    {
      name: "Loading, none and an error",
      description: "While the times load it keeps their place. Without `emptyState` one line says there are none.",
      render: () => (
        <I18nProvider locale="en-GB">
          <div className="grid w-(--size-step-192) max-w-full gap-6 sm:grid-cols-3">
            <TimeSlotPicker label="Loading" slots={[]} isLoading />
            <TimeSlotPicker label="No times" slots={[]} />
            <TimeSlotPicker label="Not chosen yet" timeZone={ZONE} slots={FEW.slice(0, 4)} isRequired isInvalid errorMessage="Choose a time." />
          </div>
        </I18nProvider>
      ),
      code: `<TimeSlotPicker label="Time" slots={data ?? []} isLoading={isLoading} />
<TimeSlotPicker label="Time" slots={slots} isRequired isInvalid={showErrors && !slot} errorMessage="Choose a time." value={slot} onChange={setSlot} />`,
    },
  ],
);

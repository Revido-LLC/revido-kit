"use client";

import { useState } from "react";
import { I18nProvider } from "react-aria-components";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../card/card";
import { weeklyHoursProblems, type Weekday, type WeeklyHours } from "./weekly-hours";
import { WeeklyHoursEditor } from "./weekly-hours-editor";

const day = (weekday: Weekday, ...ranges: [string, string][]): WeeklyHours[] => ranges.map(([start, end]) => ({ weekday, start, end }));
const OFFICE = [...day(1, ["09:00", "12:30"], ["13:30", "17:00"]), ...day(2, ["09:00", "17:00"]), ...day(3, ["09:00", "17:00"]), ...day(4, ["09:00", "17:00"]), ...day(5, ["09:00", "15:00"])];
const BAR = [...day(4, ["16:00", "24:00"]), ...day(5, ["16:00", "24:00"]), ...day(6, ["12:00", "24:00"]), ...day(7, ["12:00", "20:00"])];
const WRONG = [...day(1, ["17:00", "09:00"]), ...day(2, ["09:00", "13:00"], ["12:00", "17:00"])];

function Settings() {
  const [hours, setHours] = useState(OFFICE);
  return (
    <Card className="w-full max-w-(--size-step-160)">
      <CardHeader><CardTitle>When can people book you?</CardTitle></CardHeader>
      <CardContent><WeeklyHoursEditor aria-label="Weekly hours" description="Times are in Amsterdam time." value={hours} onChange={setHours} /></CardContent>
      <CardFooter><Button disabled={weeklyHoursProblems(hours).length > 0}>Save hours</Button></CardFooter>
    </Card>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "WeeklyHoursEditor",
    category: "forms",
    status: "beta",
    description: "Set the hours of a normal week: days on or off, breaks, and one day copied to others.",
    whenToUse: ["Opening hours of a shop or office.", "When a person, room or vehicle can be booked."],
    whenNotToUse: ["One time — use TimeField.", "Holidays and other single days — keep those in a list of their own.", "Choosing a free time — use TimeSlotPicker."],
    keyboard: ["Tab — through the switch, times and buttons of each day", "Space — switch a day on or off", "↑ / ↓ or digits — change an hour or minute"],
    tokens: ["primary", "border-subtle", "destructive", "foreground-tertiary", "control-height-md"],
    related: ["TimeField", "TimeSlotPicker", "Switch"],
    preview: () => <I18nProvider locale="en-GB"><WeeklyHoursEditor className="w-full max-w-(--size-step-130)" aria-label="Opening hours" defaultValue={OFFICE} /></I18nProvider>,
    controls: {
      hourCycle: { type: "select", options: ["12", "24"], default: "24" },
      isReadOnly: { type: "boolean", default: false },
      isDisabled: { type: "boolean", default: false },
    },
    playground: ({ hourCycle, ...props }) => <WeeklyHoursEditor className="w-full max-w-(--size-step-130)" label="Opening hours" defaultValue={OFFICE} hourCycle={Number(hourCycle) as 12 | 24} {...props} />,
  },
  [
    {
      name: "In a settings card",
      description: "Plus adds hours after a break; the copy button puts a day's hours on others. `weeklyHoursProblems` tells whether the hours can be saved.",
      render: () => <I18nProvider locale="en-GB"><Settings /></I18nProvider>,
      code: `const [hours, setHours] = useState<WeeklyHours[]>([{ weekday: 1, start: "09:00", end: "17:00" }]);

<WeeklyHoursEditor label="When can people book you?" value={hours} onChange={setHours} />
<Button disabled={weeklyHoursProblems(hours).length > 0}>Save hours</Button>`,
    },
    {
      name: "Until midnight, as text",
      description: "`isReadOnly` shows the hours without controls. Hours until the end of the day end at `24:00`.",
      render: () => <I18nProvider locale="en-GB"><WeeklyHoursEditor className="w-full max-w-(--size-step-96)" label="Opening hours" defaultValue={BAR} isReadOnly /></I18nProvider>,
      code: `<WeeklyHoursEditor label="Opening hours" value={[{ weekday: 5, start: "16:00", end: "24:00" }]} isReadOnly />`,
    },
    {
      name: "Hours that cannot be right",
      description: "The editor points out an end before its start and hours that overlap, once somebody is done with the day.",
      render: () => <I18nProvider locale="en-US"><WeeklyHoursEditor className="w-full max-w-(--size-step-130)" label="Opening hours" defaultValue={WRONG} firstDayOfWeek="mon" /></I18nProvider>,
      code: `<WeeklyHoursEditor label="Opening hours" value={hours} onChange={setHours} firstDayOfWeek="mon" />`,
    },
  ],
);

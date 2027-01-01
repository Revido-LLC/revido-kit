import { parseDate, parseTime } from "@internationalized/date";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { DatePicker, DateRangePicker, KitProvider, TimeField, TimeSlotPicker, WeeklyHoursEditor, type TimeSlot, type WeeklyHours } from "../../src";
import { examples as slotExamples } from "../../src/components/time-slot-picker/time-slot-picker.examples";
import { examples as hourExamples } from "../../src/components/weekly-hours/weekly-hours-editor.examples";
import "./style.css";

/** `?dark`, `?rtl`, `?locale=he` and `?examples`, which shows the examples of the docs. */
const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", params.has("dark"));
document.documentElement.dir = params.has("rtl") ? "rtl" : "ltr";
const slotsOn = (day: string): TimeSlot[] => Array.from({ length: 12 }, (_, index) => ({ start: new Date(Date.parse(`${day}T09:00:00Z`) + index * 1_800_000).toISOString() }));

function Fixture() {
  const [day, setDay] = useState("2026-01-12");
  const [slot, setSlot] = useState<string | null>(null);
  const [hours, setHours] = useState<WeeklyHours[]>([{ weekday: 1, start: "09:00", end: "17:00" }]);
  return <>
    <button type="button" onClick={() => { setDay("2026-01-13"); setSlot(null); }}>Next day</button>
    <TimeSlotPicker label="Time" timeZone="UTC" slots={slotsOn(day)} value={slot} onChange={setSlot} />
    <output data-testid="slot">{slot}</output>
    <WeeklyHoursEditor label="Opening hours" value={hours} onChange={setHours} />
    <TimeField label="Alarm" defaultValue={parseTime("09:30")} />
    <TimeField label="Touch" size="lg" defaultValue={parseTime("09:30")} />
    <DatePicker label="Day" defaultValue={parseDate("2026-01-09")} />
    <DatePicker label="Words" displayFormat="day-month" defaultValue={parseDate("2026-01-09")} />
    <DatePicker label="Month first" displayFormat="month-day" defaultValue={parseDate("2026-01-09")} />
    <DateRangePicker label="Stay" displayFormat="day-month" defaultValue={{ start: parseDate("2026-01-09"), end: parseDate("2026-02-11") }} />
    <output data-testid="hours">{hours.map(({ weekday, start, end }) => `${weekday} ${start}-${end}`).join(", ")}</output>
  </>;
}

createRoot(document.getElementById("root")!).render(
  <KitProvider locale={params.get("locale") ?? (params.has("rtl") ? "ar" : "en-GB")} motion={false}>
    <main className="flex min-h-screen flex-col gap-6 bg-background p-4 text-foreground">
      {params.has("examples") ? [...slotExamples, ...hourExamples].map((example) => <section key={example.name} className="flex flex-col gap-2"><h2 className="text-body font-medium">{example.name}</h2>{example.render()}</section>) : <Fixture />}
    </main>
  </KitProvider>,
);

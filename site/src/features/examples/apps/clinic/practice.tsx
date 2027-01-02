'use client';

import {useState} from 'react';
import {Button, Card, NumberField, SectionHeading, Switch, WeeklyHoursEditor, toast, type WeeklyHours} from '@revido/kit';

const WEEKDAYS = [1, 2, 3, 4, 5] as const;
const HOURS: WeeklyHours[] = WEEKDAYS.map(weekday => ({weekday, start: '09:00', end: weekday === 5 ? '13:00' : '17:00'}));

export function Practice() {
  const [hours, setHours] = useState(HOURS);
  const [saved, setSaved] = useState(HOURS);
  return <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
    <Card padding="lg"><form className="flex flex-col gap-6" onSubmit={event => {event.preventDefault(); setSaved(hours); toast.success('Opening hours saved', {toasterId: 'clinic'});}}>
      <SectionHeading title="Opening hours" description="Patients can book online at these times." />
      <WeeklyHoursEditor aria-label="Opening hours" value={hours} onChange={setHours} hourCycle={24} />
      <div className="flex gap-2"><Button type="submit" disabled={hours === saved}>Save hours</Button><Button variant="ghost" disabled={hours === saved} onPress={() => setHours(saved)}>Undo changes</Button></div>
    </form></Card>
    <Card padding="lg"><div className="flex flex-col gap-5">
      <SectionHeading title="Reminders" description="These save by themselves." />
      <Switch defaultSelected description="A text message one day before.">Remind patients</Switch>
      <Switch defaultSelected description="Ask again when nobody answers.">Ask for a confirmation</Switch>
      <Switch description="People on the list get a message when a time becomes free.">Waiting list</Switch>
      <NumberField label="Minutes between visits" showStepper minValue={0} maxValue={30} step={5} defaultValue={5} />
    </div></Card>
  </div>;
}

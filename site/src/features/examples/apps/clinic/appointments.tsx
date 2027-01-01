'use client';

import {useState} from 'react';
import {parseDate, type CalendarDate} from '@internationalized/date';
import {Button, Calendar, Card, EmptyState, Icon, ListRow, ListView, SectionHeading, Select, Status, TextField, TimeSlotPicker, formatDate} from '@revido/kit';
import {CalendarX, ChevronLeft, ChevronRight, Coffee} from 'lucide-react';
import {PATIENTS, TODAY, ZONE, visitStatuses, type Visit} from './data';

const isWeekend = (day: CalendarDate) => [0, 6].includes(day.toDate('UTC').getUTCDay());
const dayName = (day: string) => day === TODAY ? 'Today' : formatDate(day, {format: 'date'});
// eslint-disable-next-line revido-kit/no-own-part -- the stored value of a visit, such as "09:30", and not only its words
const timeOf = (iso: string) => new Intl.DateTimeFormat('en-GB', {hour: '2-digit', minute: '2-digit', timeZone: ZONE}).format(new Date(iso));

/** Half hours from 09:00 to 16:30 that nobody has booked yet. */
const freeSlots = (day: CalendarDate, taken: readonly string[]) => Array.from({length: 16}, (_, index) => new Date(Date.parse(`${day.toString()}T00:00:00Z`) + (7 * 60 + index * 30) * 60_000).toISOString())
  .filter((iso, index) => (index * 5 + day.day) % 3 !== 0 && !taken.includes(timeOf(iso))).map(start => ({start}));

export function Appointments({visits, onOpen, onBook}: {visits: readonly Visit[]; onOpen: (id: string) => void; onBook: (visit: Pick<Visit, 'day' | 'time' | 'patient' | 'reason'>) => void}) {
  const [day, setDay] = useState<CalendarDate>(parseDate(TODAY));
  const [slot, setSlot] = useState<string | null>(null);
  const [patient, setPatient] = useState('Hana Mori');
  const [reason, setReason] = useState('');
  const show = (next: CalendarDate) => {setDay(next); setSlot(null);};
  const onDay = visits.filter(visit => visit.day === day.toString()).sort((a, b) => a.time.localeCompare(b.time));

  return <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
    <section className="flex min-w-0 flex-col gap-3">
      <SectionHeading title={dayName(day.toString())} count={onDay.length} actions={<>
        <Button variant="ghost" size="icon-sm" aria-label="Day before" onPress={() => show(day.subtract({days: 1}))}><Icon as={ChevronLeft} className="rtl:-scale-x-100" /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Day after" onPress={() => show(day.add({days: 1}))}><Icon as={ChevronRight} className="rtl:-scale-x-100" /></Button>
      </>} />
      <ListView aria-label={`Visits, ${dayName(day.toString())}`} selectionMode="none" onAction={key => onOpen(String(key))}
        renderEmptyState={() => <EmptyState density="compact" icon={Coffee} title="No visits" description={isWeekend(day) ? 'The practice is closed.' : 'The whole day is free.'} />}>
        {onDay.map(visit => <ListRow key={visit.id} id={visit.id} textValue={visit.patient} leading={{kind: 'avatar', name: visit.patient}} title={visit.patient} subtitle={`${visit.time} · ${visit.reason}`} trailing={<Status of={visitStatuses} value={visit.status} variant="badge" size="sm" />} />)}
      </ListView>
    </section>
    <Card padding="lg">
      <form className="flex flex-col gap-5" onSubmit={event => {
        event.preventDefault();
        if (!slot) return;
        onBook({day: day.toString(), time: timeOf(slot), patient, reason: reason.trim() || 'Visit'});
        setSlot(null); setReason('');
      }}>
        <SectionHeading title="Book a visit" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Patient" items={PATIENTS.map(({name}) => ({id: name, label: name}))} selectedKey={patient} onSelectionChange={key => setPatient(String(key))} />
          <TextField label="Reason" placeholder="Shoulder exercises" value={reason} onChange={setReason} />
        </div>
        <div className="flex flex-col gap-6 sm:flex-row">
          <Calendar className="self-center sm:self-start" aria-label="Day" timeZone={ZONE} value={day} onChange={show} showFooter={false} />
          <TimeSlotPicker className="min-w-0 flex-1" label="Time" timeZone={ZONE} hourCycle={24} slots={isWeekend(day) ? [] : freeSlots(day, onDay.map(visit => visit.time))} value={slot} onChange={setSlot}
            emptyState={<EmptyState density="compact" icon={CalendarX} title="Closed on weekends" actionLabel="Go to Monday" actionVariant="secondary" onAction={() => show(day.add({days: day.toDate('UTC').getUTCDay() === 6 ? 2 : 1}))} />} />
        </div>
        <Button type="submit" size="lg" disabled={!slot} disabledReason="Choose a time first">{slot ? `Book ${patient.split(' ')[0]} at ${timeOf(slot)}` : 'Book the visit'}</Button>
      </form>
    </Card>
  </div>;
}

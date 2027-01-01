'use client';

import {useState} from 'react';
import {parseDate, type CalendarDate} from '@internationalized/date';
import {Button, Calendar, Card, CardContent, CardDescription, CardHeader, CardTitle, EmptyState, Notice, TimeSlotPicker, formatDate} from '@revido/kit';
import {CalendarX} from 'lucide-react';

const ZONE = 'Europe/Amsterdam';
const slotsOn = (day: CalendarDate) => Array.from({length: 16}, (_, index) => index).filter(index => (index * 5 + day.day) % 3 !== 0)
  .map(index => ({start: new Date(Date.parse(`${day.toString()}T00:00:00Z`) + (7 * 60 + index * 30) * 60_000).toISOString()}));
const FIRST = parseDate('2026-10-14');
const when = (iso: string) => formatDate(iso, {format: 'dateTime', locale: 'en-GB', timeZone: ZONE});

export default function Booking() {
  const [day, setDay] = useState<CalendarDate>(FIRST);
  const [slot, setSlot] = useState<string | null>(slotsOn(FIRST)[4]!.start);
  const [booked, setBooked] = useState<string | null>(null);
  const weekday = day.toDate('UTC').getUTCDay();
  const isWeekend = weekday === 0 || weekday === 6;
  return <Card>
    <CardHeader><CardTitle size="large"><h3>Book a visit</h3></CardTitle><CardDescription>Shoulder exercises with Hana Mori, 45 minutes</CardDescription></CardHeader>
    <CardContent className="flex-1">
      <div className="flex h-full flex-col gap-5">
        <div className="flex flex-col gap-6 sm:flex-row">
          <Calendar className="self-center sm:self-start" aria-label="Day" timeZone={ZONE} value={day} onChange={next => {setDay(next); setSlot(null); setBooked(null);}} showFooter={false} />
          <TimeSlotPicker className="flex-1" label="Time" timeZone={ZONE} hourCycle={24} slots={isWeekend ? [] : slotsOn(day)} value={slot} onChange={next => {setSlot(next); setBooked(null);}}
            emptyState={<EmptyState headingLevel={4} density="compact" icon={CalendarX} title="Closed on weekends" actionLabel="Next free day" actionVariant="secondary" onAction={() => setDay(day.add({days: weekday === 6 ? 2 : 1}))} />} />
        </div>
        {booked ? <Notice tone="success" emphasis="strong" actionLayout="separate" action={{label: 'Change', onPress: () => setBooked(null)}}>{`Booked for ${when(booked)}.`}</Notice>
          : <Button size="lg" disabled={!slot} onPress={() => setBooked(slot)}>{slot ? `Book ${when(slot)}` : 'Choose a time'}</Button>}
      </div>
    </CardContent>
  </Card>;
}

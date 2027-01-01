'use client';

import {useState} from 'react';
import {parseDate, type CalendarDate} from '@internationalized/date';
import {
  AppFrame, Badge, Button, Calendar, Card, EmptyState, ListRow, ListView, Notice, PageBar, PageContent, PageProvider, SectionHeading, Select, Sidebar,
  SidebarContent, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarTrigger, TimeSlotPicker,
} from '@revido/kit';
import {CalendarDays, CalendarX, HeartPulse, MessageCircle, Settings2, Users} from 'lucide-react';
import {AppLogo} from './app-logo';

const ZONE = 'Europe/Amsterdam';
const FIRST = '2026-10-14';
const VISITS = [
  {id: 'v1', time: '09:00', name: 'Ines Carvalho', reason: 'Knee, second visit', state: 'Here', tone: 'success'},
  {id: 'v2', time: '09:30', name: 'Oscar Lindqvist', reason: 'First visit, back pain', state: 'Here', tone: 'success'},
  {id: 'v3', time: '10:15', name: 'Hana Mori', reason: 'Shoulder exercises', state: 'Confirmed', tone: 'info'},
  {id: 'v4', time: '11:00', name: 'Daan Visser', reason: 'Running injury', state: 'Confirmed', tone: 'info'},
  {id: 'v5', time: '13:30', name: 'Leila Haddad', reason: 'Check after surgery', state: 'Not confirmed', tone: 'warning'},
  {id: 'v6', time: '14:15', name: 'Marco Bianchi', reason: 'Neck and posture', state: 'Confirmed', tone: 'info'},
] as const;
const PATIENTS = ['Ines Carvalho', 'Oscar Lindqvist', 'Hana Mori', 'Daan Visser', 'Leila Haddad'].map(name => ({id: name, label: name}));
const slotsOn = (day: CalendarDate) => Array.from({length: 16}, (_, index) => index).filter(index => (index * 5 + day.day) % 3 !== 0)
  .map(index => ({start: new Date(Date.parse(`${day.toString()}T00:00:00Z`) + (7 * 60 + index * 30) * 60_000).toISOString()}));

export function ClinicApp() {
  const [day, setDay] = useState<CalendarDate>(parseDate(FIRST));
  const [slot, setSlot] = useState<string | null>(null);
  const [patient, setPatient] = useState('Hana Mori');
  const [booked, setBooked] = useState<string | null>(null);
  const weekend = [0, 6].includes(day.toDate('UTC').getUTCDay());
  const when = (iso: string) => new Intl.DateTimeFormat('en-GB', {weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: ZONE}).format(new Date(iso));

  return <SidebarProvider>
    <PageProvider>
      <AppFrame
        contentAs="div"
        sidebar={<Sidebar aria-label="Willow Clinic">
          <SidebarHeader><AppLogo icon={HeartPulse} name="Willow" /></SidebarHeader>
          <SidebarContent><SidebarGroup>
            <SidebarItem icon={<CalendarDays />} aria-current="true">Appointments</SidebarItem>
            <SidebarItem icon={<Users />}>Patients</SidebarItem>
            <SidebarItem icon={<MessageCircle />} count={2}>Messages</SidebarItem>
            <SidebarItem icon={<Settings2 />}>Practice</SidebarItem>
          </SidebarGroup></SidebarContent>
        </Sidebar>}
      >
        <PageBar headingLevel={3} titleSize="large" crumbs={[{label: 'Appointments'}]} leading={<SidebarTrigger />} />
        <PageContent>
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
            <div className="flex min-w-0 flex-col gap-3">
              <SectionHeading level={4} title="Today" count={VISITS.length} />
              <ListView aria-label="Visits today">
                {VISITS.map(visit => <ListRow key={visit.id} id={visit.id} textValue={visit.name} leading={{kind: 'avatar', name: visit.name}} title={visit.name} subtitle={`${visit.time} · ${visit.reason}`} trailing={<Badge size="sm" tone={visit.tone}>{visit.state}</Badge>} />)}
              </ListView>
            </div>
            <Card padding="lg">
              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <SectionHeading level={4} title="Book a visit" />
                  <Select aria-label="Patient" items={PATIENTS} selectedKey={patient} onSelectionChange={key => setPatient(String(key))} />
                </div>
                <div className="flex flex-col gap-6 sm:flex-row">
                  <Calendar className="self-center sm:self-start" aria-label="Day" timeZone={ZONE} value={day} onChange={next => {setDay(next); setSlot(null);}} showFooter={false} />
                  <TimeSlotPicker className="flex-1" label="Time" timeZone={ZONE} hourCycle={24} slots={weekend ? [] : slotsOn(day)} value={slot} onChange={setSlot}
                    emptyState={<EmptyState density="compact" icon={CalendarX} title="Closed on weekends" actionLabel="Next free day" actionVariant="secondary" onAction={() => setDay(day.add({days: day.toDate('UTC').getUTCDay() === 6 ? 2 : 1}))} />} />
                </div>
                {booked && <Notice tone="success">{booked}</Notice>}
                <Button disabled={!slot} onPress={() => {if (slot) {setBooked(`${patient} is booked for ${when(slot)}.`); setSlot(null);}}}>Book {patient.split(' ')[0]}</Button>
              </div>
            </Card>
          </div>
        </PageContent>
      </AppFrame>
    </PageProvider>
  </SidebarProvider>;
}

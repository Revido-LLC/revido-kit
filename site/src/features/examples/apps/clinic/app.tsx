'use client';

import {useState} from 'react';
import {
  AppFrame, EmptyState, PageBar, PageContent, PageProvider, Sidebar, SidebarAccount, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider,
  SidebarTrigger, Skeleton, Toaster, toast, Menu, MenuItem,
} from '@revido/kit';
import {CalendarDays, CalendarPlus, HeartPulse, Settings2, Users} from 'lucide-react';
import {AppLogo, LoadError, Screen, type AppProps} from '../shared';
import {Appointments} from './appointments';
import {PATIENTS, TODAY, VISITS, type Visit} from './data';
import {Patients} from './patients';
import {Practice} from './practice';
import {VisitSheet} from './visit-sheet';

const PLACES = [{name: 'Appointments', icon: CalendarDays}, {name: 'Patients', icon: Users}, {name: 'Practice', icon: Settings2}] as const;
const TOASTS = {toasterId: 'clinic'};

export function ClinicApp({status = 'ready', onRetry}: AppProps) {
  const [place, setPlace] = useState<typeof PLACES[number]['name']>('Appointments');
  const [visits, setVisits] = useState(VISITS);
  const [patients, setPatients] = useState(PATIENTS);
  const [patient, setPatient] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = visits.find(visit => visit.id === openId);

  function book(values: Pick<Visit, 'day' | 'time' | 'patient' | 'reason'>) {
    const id = `v${visits.length + 10}`;
    setVisits(all => [...all, {id, room: 'Room 1', status: 'confirmed', ...values}]);
    toast.success(`${values.patient} is booked at ${values.time}`, {...TOASTS, action: {label: 'Undo', onClick: () => setVisits(all => all.filter(visit => visit.id !== id))}});
  }

  return <Screen><SidebarProvider><PageProvider>
    <AppFrame contentAs="div" sidebar={<Sidebar aria-label="Willow Clinic">
      <SidebarHeader><AppLogo icon={HeartPulse} name="Willow" /></SidebarHeader>
      <SidebarContent><SidebarGroup>
        {PLACES.map(({name, icon: Glyph}) => <SidebarItem key={name} icon={<Glyph />} isActive={place === name} onPress={() => setPlace(name)}
          {...(name === 'Appointments' ? {count: visits.filter(visit => visit.day === TODAY).length, countTone: 'quiet' as const} : {})}>{name}</SidebarItem>)}
      </SidebarGroup></SidebarContent>
      <SidebarFooter><SidebarAccount name="Femke de Boer" description="Front desk" aria-label="Account menu for Femke de Boer" menu={<Menu><MenuItem id="settings">Settings</MenuItem><MenuItem id="out">Log out</MenuItem></Menu>} /></SidebarFooter>
    </Sidebar>}>
      <PageBar titleSize="large" crumbs={[{label: place}]} leading={<SidebarTrigger />} />
      <PageContent>
        {status === 'error' ? <LoadError what="The agenda" onRetry={onRetry} />
          : status === 'loading' ? <div role="status" aria-label="Loading the agenda" className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"><Skeleton variant="list" rows={6} /><Skeleton variant="card" /></div>
            : place === 'Practice' ? <Practice />
              : status === 'empty' ? <div className="grid flex-1 place-items-center"><EmptyState headingLevel={2} icon={CalendarPlus} title={place === 'Patients' ? 'No patients yet' : 'The agenda is still empty'} description="Set your opening hours. Then patients can book online." actionLabel="Set opening hours" onAction={() => setPlace('Practice')} /></div>
                : place === 'Patients' ? <Patients patients={patients} openId={patient} onOpen={setPatient} onNote={(id, note) => setPatients(all => all.map(item => item.id === id ? {...item, note} : item))} />
                  : <Appointments visits={visits} onOpen={setOpenId} onBook={book} />}
      </PageContent>
    </AppFrame>
    {open && <VisitSheet visit={open} onClose={() => setOpenId(null)}
      onStatus={next => setVisits(all => all.map(visit => visit.id === open.id ? {...visit, status: next} : visit))}
      onPatient={() => {setOpenId(null); setPatient(patients.find(({name}) => name === open.patient)?.id ?? null); setPlace('Patients');}}
      onCancel={() => {setVisits(all => all.filter(visit => visit.id !== open.id)); setOpenId(null); toast('Visit canceled', TOASTS);}} />}
    <Toaster id={TOASTS.toasterId} />
  </PageProvider></SidebarProvider></Screen>;
}

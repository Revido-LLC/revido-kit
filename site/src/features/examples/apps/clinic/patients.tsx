'use client';

import {useState} from 'react';
import {Button, Card, DescriptionList, EmptyState, Icon, ListRow, ListView, SearchField, SectionHeading, Textarea, Timeline, DateText, Avatar, toast} from '@revido/kit';
import {ArrowLeft, UserSearch} from 'lucide-react';
import {NOW, ZONE, type Patient} from './data';

export function Patients({patients, openId, onOpen, onNote}: {patients: readonly Patient[]; openId: string | null; onOpen: (id: string | null) => void; onNote: (id: string, note: string) => void}) {
  const [query, setQuery] = useState('');
  const shown = patients.filter(patient => patient.name.toLowerCase().includes(query.trim().toLowerCase()));
  // A wide window always shows a file beside the list; a phone shows one or the other.
  const open = patients.find(({id}) => id === openId) ?? patients[0]!;
  return <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
    <section aria-label="All patients" className={openId ? 'hidden flex-col gap-3 lg:flex' : 'flex flex-col gap-3'}>
      <SearchField aria-label="Search patients" placeholder="Search by name" value={query} onChange={setQuery} />
      <ListView aria-label="Patients" selectionMode="single" selectedKeys={[open.id]} disallowEmptySelection onAction={key => onOpen(String(key))} onSelectionChange={keys => {const [key] = [...keys as Set<string>]; if (key) onOpen(key);}}
        renderEmptyState={() => <EmptyState headingLevel={2} density="compact" icon={UserSearch} title="Nobody with that name" />}>
        {shown.map(patient => <ListRow key={patient.id} id={patient.id} textValue={patient.name} leading={{kind: 'avatar', name: patient.name}} title={patient.name} subtitle={patient.phone} />)}
      </ListView>
    </section>
    <div className={openId ? 'flex min-w-0 flex-col gap-3' : 'hidden min-w-0 flex-col gap-3 lg:flex'}>
      <div className="lg:hidden"><Button variant="ghost" size="sm" onPress={() => onOpen(null)}><Icon as={ArrowLeft} className="rtl:-scale-x-100" />All patients</Button></div>
      <PatientFile key={open.id} patient={open} onNote={note => onNote(open.id, note)} />
    </div>
  </div>;
}

function PatientFile({patient, onNote}: {patient: Patient; onNote: (note: string) => void}) {
  const [note, setNote] = useState(patient.note);
  return <Card padding="lg"><div className="flex flex-col gap-6">
    <div className="flex items-center gap-4"><Avatar size="2xl" name={patient.name} isDecorative /><SectionHeading size="lg" title={patient.name} description={`Patient since ${patient.since}`} /></div>
    <DescriptionList items={[{term: 'Born', details: <DateText value={patient.born} format="date" />}, {term: 'Phone', details: patient.phone}, {term: 'Doctor', details: patient.doctor}, {term: 'Insurance', details: 'Basic, with physiotherapy'}]} />
    <form className="flex flex-col gap-3" onSubmit={event => {event.preventDefault(); onNote(note.trim()); toast.success('Note saved', {toasterId: 'clinic'});}}>
      <SectionHeading level={3} size="sm" title="Note for the next visit" />
      <Textarea aria-label="Note for the next visit" rows={3} placeholder="What should we remember?" value={note} onChange={event => setNote(event.target.value)} />
      <div><Button type="submit" variant="outline" disabled={note.trim() === patient.note}>Save note</Button></div>
    </form>
    <section className="flex flex-col gap-3">
      <SectionHeading level={3} size="sm" title="History" />
      <Timeline items={patient.history.map(({id, at, text}) => ({id, createdAt: at, action: text}))} now={NOW} timeZone={ZONE} />
    </section>
  </div></Card>;
}

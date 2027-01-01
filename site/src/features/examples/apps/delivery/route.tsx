'use client';

import {Badge, Button, Card, Disclosure, Icon, ListRow, ListView, Meter, SectionHeading} from '@revido/kit';
import {ArrowRight, MessageSquareWarning, Package, PartyPopper} from 'lucide-react';
import type {Stop} from './data';

/** The day: how far it is, the next door, then all others. */
export function Route({stops, onOpen, onBreak}: {stops: readonly Stop[]; onOpen: (id: string) => void; onBreak: () => void}) {
  const open = stops.filter(stop => !stop.outcome);
  const done = stops.filter(stop => stop.outcome);
  const [next, ...later] = open;
  const row = (stop: Stop) => <ListRow key={stop.id} id={stop.id} textValue={stop.name} leading={stop.outcome ? {kind: 'status', category: stop.outcome.kind === 'delivered' ? 'done' : 'cancelled'} : {kind: 'status', category: 'todo'}}
    title={stop.name} subtitle={stop.outcome ? stop.outcome.kind === 'delivered' ? stop.outcome.to : stop.outcome.why : `${stop.window} · ${stop.street}`} trailing={!stop.outcome && stop.parcels.length > 1 ? <Badge size="sm">{stop.parcels.length}</Badge> : undefined} />;
  return <div className="flex flex-col gap-6 p-4">
    <Meter label="Your route" value={done.length} max={stops.length} valueText={`${done.length} of ${stops.length} stops`} showLegend={false} tooltip={false} />
    {next ? <Card padding="lg"><div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3"><Badge tone="primary">Next stop</Badge><span className="font-medium tabular-nums">{next.window}</span></div>
      <SectionHeading size="lg" title={next.street} description={`${next.name}, ${next.city}`} />
      <div className="flex flex-col gap-2">
        <span className="flex items-center gap-2"><Icon as={Package} tone="secondary" />{next.parcels.length === 1 ? '1 parcel' : `${next.parcels.length} parcels`}</span>
        {next.note && <span className="flex items-start gap-2"><Icon as={MessageSquareWarning} tone="secondary" /><span className="min-w-0 text-pretty">{next.note}</span></span>}
      </div>
      <Button size="lg" onPress={() => onOpen(next.id)}>I am here<Icon as={ArrowRight} className="rtl:-scale-x-100" /></Button>
    </div></Card> : <Card padding="lg"><div className="flex flex-col items-center gap-4 py-4 text-center"><Icon as={PartyPopper} size="xl" tone="primary" /><SectionHeading size="lg" title="That was the last one" description="Drive back and bring the keys inside." className="items-center" /><Button size="lg" variant="outline" onPress={onBreak}>See your day</Button></div></Card>}
    {later.length > 0 && <section className="flex flex-col gap-2"><SectionHeading title="After that" count={later.length} /><ListView aria-label="Stops after the next one" selectionMode="none" onAction={key => onOpen(String(key))}>{later.map(row)}</ListView></section>}
    {done.length > 0 && <Disclosure title="Done" count={done.length}><ListView aria-label="Finished stops" selectionMode="none">{done.map(row)}</ListView></Disclosure>}
  </div>;
}

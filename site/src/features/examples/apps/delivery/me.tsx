'use client';

import {useState} from 'react';
import {Button, Card, Checkbox, Icon, Notice, PersonName, SectionHeading, StatCard, Switch} from '@revido/kit';
import {Coffee, Play} from 'lucide-react';
import type {Stop} from './data';

const VAN = ['Lights', 'Tires', 'Mirrors', 'First-aid box'];

export function Me({stops}: {stops: readonly Stop[]}) {
  const [onBreak, setOnBreak] = useState(false);
  const [van, setVan] = useState<readonly string[]>(VAN.slice(0, 3));
  const delivered = stops.filter(stop => stop.outcome?.kind === 'delivered');
  return <div className="flex flex-col gap-5 p-4">
    <PersonName name="Sam Okoye" size="lg" description="Petal & Stem, van 12, since 07:30" />
    <div className="grid grid-cols-2 gap-3"><StatCard label="Delivered" value={delivered.reduce((sum, stop) => sum + stop.parcels.length, 0)} detail="parcels" /><StatCard label="Did not work" value={stops.filter(stop => stop.outcome?.kind === 'missed').length} detail="stops" /></div>
    <Card padding="lg"><div className="flex flex-col gap-4">
      <SectionHeading title="Break" description="30 minutes, whenever you like." />
      {onBreak && <Notice tone="info">Your break started at 10:45. Enjoy it.</Notice>}
      <Button size="lg" variant={onBreak ? 'primary' : 'outline'} onPress={() => setOnBreak(!onBreak)}><Icon as={onBreak ? Play : Coffee} />{onBreak ? 'Back to work' : 'Start my break'}</Button>
    </div></Card>
    <Card padding="lg"><div className="flex flex-col gap-4"><SectionHeading title="Check the van" description={van.length === VAN.length ? 'All good. Drive safely.' : `${VAN.length - van.length} left`} />{VAN.map(item => <Checkbox key={item} isSelected={van.includes(item)} onChange={on => setVan(all => on ? [...all, item] : all.filter(other => other !== item))}>{item}</Checkbox>)}</div></Card>
    <Card padding="lg"><Switch size="lg" defaultSelected description="Stops, notes and messages out loud.">Read aloud while driving</Switch></Card>
  </div>;
}

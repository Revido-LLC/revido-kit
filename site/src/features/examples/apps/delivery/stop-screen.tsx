'use client';

import {useState} from 'react';
import {Button, Callout, Card, Checkbox, Icon, PageBar, RadioCard, RadioCardGroup, SectionHeading, Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter, SheetHeader, SheetTitle, TextField, toast} from '@revido/kit';
import {ArrowLeft, Check, Copy, MapPin, Phone, X} from 'lucide-react';
import {REASONS, type Outcome, type Stop} from './data';

/** Everything for one door: check the parcels, then say how it went. */
export function StopScreen({stop, onBack, onDone}: {stop: Stop; onBack: () => void; onDone: (outcome: Outcome) => void}) {
  const [checked, setChecked] = useState<readonly string[]>([]);
  const [sheet, setSheet] = useState<'delivered' | 'missed' | null>(null);
  const left = stop.parcels.length - checked.length;
  return <>
    <PageBar titleSize="large" crumbs={[{label: stop.name}]} leading={<Button variant="ghost" size="icon" aria-label="Back to the route" onPress={onBack}><Icon as={ArrowLeft} className="rtl:-scale-x-100" /></Button>} />
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
      <Card padding="md"><div className="flex flex-col gap-4">
        <div className="flex items-start gap-3"><Icon as={MapPin} size="lg" tone="primary" /><div className="flex flex-col"><span className="text-lg font-semibold">{stop.street}</span><span className="text-foreground-secondary">{stop.city} · {stop.window}</span></div></div>
        <div className="grid grid-cols-2 gap-2">
          <Button size="lg" variant="outline" href={`tel:${stop.phone}`} reloadDocument><Icon as={Phone} />Call</Button>
          <Button size="lg" variant="outline" onPress={() => {void navigator.clipboard.writeText(`${stop.street}, ${stop.city}`).then(() => toast.success('Address copied', {toasterId: 'delivery'}), () => toast.error('Copying is blocked here', {toasterId: 'delivery'}));}}><Icon as={Copy} />Address</Button>
        </div>
      </div></Card>
      {stop.note && <Callout tone="warning" title="Note" description={stop.note} />}
      <section className="flex flex-col gap-3">
        <SectionHeading title="Parcels" count={stop.parcels.length} description={left ? 'Mark each one as you take it out.' : 'You have them all.'} />
        <Card padding="md"><div className="flex flex-col gap-4">{stop.parcels.map(parcel => <Checkbox key={parcel.id} isSelected={checked.includes(parcel.id)} onChange={on => setChecked(all => on ? [...all, parcel.id] : all.filter(id => id !== parcel.id))}>{parcel.text}</Checkbox>)}</div></Card>
      </section>
    </div>
    <div className="flex shrink-0 flex-col gap-2 border-t border-border-subtle bg-background p-4">
      <Button size="lg" disabled={left > 0} disabledReason="Mark all parcels first" onPress={() => setSheet('delivered')}><Icon as={Check} />{left > 0 ? `${left} ${left === 1 ? 'parcel' : 'parcels'} to mark` : 'Hand over'}</Button>
      <Button size="lg" variant="ghost" onPress={() => setSheet('missed')}><Icon as={X} />It did not work</Button>
    </div>
    {sheet === 'delivered' && <HandOver stop={stop} onClose={() => setSheet(null)} onDone={to => onDone({kind: 'delivered', to})} />}
    {sheet === 'missed' && <Missed onClose={() => setSheet(null)} onDone={why => onDone({kind: 'missed', why})} />}
  </>;
}

function HandOver({stop, onDone, onClose}: {stop: Stop; onDone: (to: string) => void; onClose: () => void}) {
  const [who, setWho] = useState('customer');
  const [detail, setDetail] = useState('');
  const [tried, setTried] = useState(false);
  const missing = who !== 'customer' && !detail.trim();
  return <Sheet side="bottom" isOpen onOpenChange={open => {if (!open) onClose();}}>
    <form className="contents" noValidate onSubmit={event => {event.preventDefault(); setTried(true); if (!missing) onDone(who === 'customer' ? 'Handed over at the door' : who === 'neighbor' ? `Neighbor, number ${detail.trim()}` : detail.trim());}}>
      <SheetHeader><SheetTitle>Who has it now?</SheetTitle></SheetHeader>
      <SheetBody><div className="flex flex-col gap-5">
        <RadioCardGroup aria-label="Who has it now?" value={who} onChange={value => {setWho(value); setTried(false);}}>
          <RadioCard value="customer" title={stop.name} description="Handed over at the door" />
          <RadioCard value="neighbor" title="A neighbor" description="The customer gets a message" />
          <RadioCard value="safe" title="A safe place" description="Dry, and not seen from the street" />
        </RadioCardGroup>
        {who !== 'customer' && <TextField key={who} size="lg" autoFocus label={who === 'neighbor' ? 'House number' : 'Where is it?'} value={detail} onChange={setDetail} isInvalid={tried && missing} errorMessage={who === 'neighbor' ? 'Which number? The customer has to find it.' : 'Describe the place in a few words.'} />}
      </div></SheetBody>
      <SheetFooter><Button type="submit" size="lg" className="flex-1">Done, next stop</Button></SheetFooter>
    </form>
  </Sheet>;
}

function Missed({onDone, onClose}: {onDone: (why: string) => void; onClose: () => void}) {
  const [why, setWhy] = useState<string | null>(null);
  return <Sheet side="bottom" isOpen onOpenChange={open => {if (!open) onClose();}}>
    <SheetHeader><SheetTitle>What happened?</SheetTitle><SheetDescription>The parcel stays in the van.</SheetDescription></SheetHeader>
    <SheetBody><RadioCardGroup aria-label="What happened?" value={why} onChange={setWhy}>{REASONS.map(({id, title, text}) => <RadioCard key={id} value={title} title={title} description={text} />)}</RadioCardGroup></SheetBody>
    <SheetFooter><SheetClose>Back</SheetClose><Button size="lg" className="flex-1" disabled={!why} onPress={() => {if (why) onDone(why);}}>Save and go on</Button></SheetFooter>
  </Sheet>;
}

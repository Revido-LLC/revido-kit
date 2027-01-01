'use client';

import {useState, type CSSProperties} from 'react';
import {
  Amount, Avatar, AvatarGroup, Button, Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle, ColorPicker, CurrencyField, DescriptionList, Icon, Meter, Notice, NumberField,
  OneTimeCodeField, RadioCard, RadioCardGroup, SetupChecklist, Slider, StatCard, StatCardAction, Switch, Timeline,
} from '@revido/kit';
import {Check, Flower2, Play} from 'lucide-react';

const PLAN = [['Wall slides', '3 sets of 10'], ['Band rows', '3 sets of 12'], ['Doorway stretch', '2 times, 30 s']] as const;
/** The one card in the full brand color, so a new color shows at once. */
export function NextVisit() {
  const [isStarted, setStarted] = useState(false);
  return <Card padding="lg" colors={{background: 'var(--primary)', foreground: 'var(--primary-foreground)'}}>
    <div className="flex flex-1 flex-col justify-between gap-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-2"><CardTitle size="large"><h3>Hana Mori</h3></CardTitle><p className="text-body">10:15, shoulder exercises</p></div>
        <Avatar name="Hana Mori" size="xl" isDecorative />
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold">Visit 4 of 6</p>
        <ul className="flex flex-col">{PLAN.map(([name, times]) => <li key={name} className="flex items-center justify-between gap-3 border-t border-current/25 py-2.5 text-body">
          <span>{name}</span><span className="tabular-nums">{times}</span>
        </li>)}</ul>
      </div>
      <Button variant="outline" onPress={() => setStarted(now => !now)}><Icon as={isStarted ? Check : Play} size="sm" />{isStarted ? 'Visit started' : 'Start the visit'}</Button>
    </div>
  </Card>;
}

const euro = (value: number) => new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR', maximumFractionDigits: 0}).format(value);
const MONEY = {
  in: {label: 'Money in', months: [['December', 158_000, '+19% on November'], ['November', 133_000, '-9% on October']]},
  out: {label: 'Money out', months: [['December', 94_000, '+3% on November'], ['November', 91_000, '+3% on October']]},
} as const;

export function Money({of}: {of: keyof typeof MONEY}) {
  const [at, setAt] = useState(0);
  const {label, months} = MONEY[of];
  const [month, value, change] = months[at]!;
  return <StatCard label={`${label}, ${month}`} value={euro(value)} detail={change} action={<StatCardAction onPress={() => setAt(1 - at)}>{`Show ${months[1 - at]![0]}`}</StatCardAction>} />;
}

export function Code() {
  const [code, setCode] = useState('482');
  return <Card>
    <CardHeader><CardTitle><h3>Is it you?</h3></CardTitle><CardDescription>We sent a code to your phone.</CardDescription></CardHeader>
    <CardContent><div className="flex flex-col gap-3">
      <OneTimeCodeField aria-label="Code from your phone" groupSize={3} value={code} onChange={setCode} />
      <p role="status" className="text-xs text-foreground-secondary">{code.length === 6 ? 'Thank you. You are signed in.' : 'Any six digits will do here.'}</p>
    </div></CardContent>
  </Card>;
}

const TEAM = ['Nora Lind', 'Tomas Reyes', 'Priya Nair', 'Ben Achterberg', 'Hana Mori', 'Oscar Lindqvist'];
export function Team() {
  const [isIn, setIn] = useState(false);
  return <Card>
    <CardHeader><CardTitle><h3>Autumn hike</h3></CardTitle><CardDescription>{isIn ? 'You and 6 others are going' : '6 people are going'}</CardDescription></CardHeader>
    <CardContent><div className="flex items-center justify-between gap-3">
      <AvatarGroup size="lg" max={5}>{[...(isIn ? ['Your Name'] : []), ...TEAM].map(name => <Avatar key={name} name={name} />)}</AvatarGroup>
      <Button size="sm" variant={isIn ? 'outline' : 'primary'} onPress={() => setIn(now => !now)}>{isIn ? 'Leave' : 'Join'}</Button>
    </div></CardContent>
  </Card>;
}

export function Invoice() {
  const [price, setPrice] = useState<number | null>(1_250);
  const [count, setCount] = useState(3);
  const [vat, setVat] = useState(.21);
  const net = (price ?? 0) * (Number.isFinite(count) ? count : 0);
  const tax = net * (Number.isFinite(vat) ? vat : 0);
  const money = {style: 'currency', currency: 'EUR'} as const;
  const [isSent, setSent] = useState(false);
  return <Card>
    <CardHeader><CardTitle><h3>New invoice</h3></CardTitle><CardDescription>For Kestrel Coffee</CardDescription></CardHeader>
    <CardContent className="flex flex-1 flex-col justify-between gap-4">
      <div className="flex flex-col gap-4">
        <CurrencyField label="Price per day" currency="EUR" value={price} onChange={next => {setPrice(next); setSent(false);}} />
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Days" value={count} minValue={1} maxValue={60} showStepper onChange={next => {setCount(next); setSent(false);}} />
          <NumberField label="VAT" value={vat} minValue={0} maxValue={1} step={.01} formatOptions={{style: 'percent'}} onChange={next => {setVat(next); setSent(false);}} />
        </div>
        <DescriptionList layout="inline" items={[{term: 'VAT', details: <Amount value={tax} format={money} />}, {term: 'Total', details: <strong><Amount value={net + tax} format={money} /></strong>}]} />
      </div>
      <Button disabled={net <= 0 || isSent} onPress={() => setSent(true)}>{isSent ? 'Invoice sent' : 'Send invoice'}</Button>
    </CardContent>
  </Card>;
}

const STEPS = [
  {id: 'shop', title: 'Name your shop', actionLabel: 'Change', detail: 'Petal & Stem'},
  {id: 'hours', title: 'Set opening hours', actionLabel: 'Set hours', detail: 'So orders arrive when you are there.'},
  {id: 'photo', title: 'Add a photo', actionLabel: 'Add', detail: 'Your window, your flowers.'},
  {id: 'pay', title: 'Connect your bank', actionLabel: 'Connect', detail: 'Get paid every Friday.'},
];
export function Setup() {
  const [done, setDone] = useState<readonly string[]>(['shop']);
  return <SetupChecklist title="Open your shop" steps={STEPS.map(({id, title, actionLabel, detail}) => ({id, title, description: detail, actionLabel, done: done.includes(id), onAction: () => setDone(all => all.includes(id) ? all : [...all, id])}))} />;
}

export function Settings() {
  const [range, setRange] = useState<number[]>([8, 18]);
  return <Card>
    <CardHeader><CardTitle><h3>Hikes near you</h3></CardTitle></CardHeader>
    <CardContent><div className="flex flex-col gap-5">
      <Slider label="Length" showValue min={0} max={30} value={range} onChange={next => setRange(next as number[])} formatOptions={{style: 'unit', unit: 'kilometer'}} />
      <Slider label="Climb" showValue min={0} max={1500} step={50} defaultValue={600} formatOptions={{style: 'unit', unit: 'meter'}} />
      <div className="flex flex-col gap-3">
        <Switch defaultSelected>Dogs are welcome</Switch>
        <Switch>Only with public transport</Switch>
      </div>
    </div></CardContent>
  </Card>;
}

/** Dark text on a light paper, light text on a dark one. */
const inkOn = (paper: string) => {
  const [red, green, blue] = [1, 3, 5].map(at => parseInt(paper.slice(at, at + 2), 16) / 255).map(part => part <= .04045 ? part / 12.92 : ((part + .055) / 1.055) ** 2.4) as [number, number, number];
  return .2126 * red + .7152 * green + .0722 * blue > .18 ? 'black' : 'white';
};
const PAPERS = ['#FFB79B', '#F6D365', '#B9E2C4', '#BFD7FF', '#4A1F3D'];
export function GiftCard() {
  const [paper, setPaper] = useState(PAPERS[0]!);
  return <Card>
    <CardHeader><CardTitle><h3>Card with the flowers</h3></CardTitle><CardDescription>Choose the paper</CardDescription>
      <CardAction><ColorPicker aria-label="Paper color" value={paper} onChange={setPaper} presets={PAPERS} /></CardAction></CardHeader>
    <CardContent className="flex flex-1 flex-col">
      <div className="flex min-h-(--size-step-32) flex-1 flex-col justify-between gap-4 rounded-card bg-(--paper) p-4 text-(--ink)" style={{'--paper': paper, '--ink': inkOn(paper)} as CSSProperties}>
        <div className="flex items-start justify-between gap-3">
          <p className="text-lg font-semibold">Happy birthday, Aiko</p>
          <Icon as={Flower2} size="lg" tone="inherit" />
        </div>
        <p className="text-body">The peonies are from the garden you like so much. Give them fresh water on Friday, and call us when they open.</p>
        <p className="text-body font-medium">Maya and Leo</p>
      </div>
    </CardContent>
  </Card>;
}

const NOW = new Date('2026-12-30T10:45:00+01:00');
export function Delivery() {
  return <Card>
    <CardHeader><CardTitle><h3>Order 20418</h3></CardTitle></CardHeader>
    <CardContent className="@container"><div className="grid gap-x-10 gap-y-4 @lg:grid-cols-2">
      <Meter label="Flowers packed" value={18} max={24} valueText="18 of 24" showLegend={false} />
      <Timeline now={NOW} timeZone="Europe/Amsterdam" items={[
        {id: 'pack', createdAt: '2026-12-30T10:20:00+01:00', actor: 'Jonas Berg', action: 'started packing'},
        {id: 'pick', createdAt: '2026-12-30T09:30:00+01:00', actor: 'Aiko Tan', action: 'picked the peonies'},
        {id: 'order', createdAt: '2026-12-30T08:12:00+01:00', actor: 'Maya Fontaine', action: 'placed the order'},
      ]} />
    </div></CardContent>
  </Card>;
}

const NOTICES = [
  {id: 'late', tone: 'warning', text: 'Port & Pine Hotel pays late', action: 'Remind'},
  {id: 'paid', tone: 'success', text: 'Kestrel Coffee paid', action: 'Hide'},
  {id: 'rate', tone: 'info', text: 'New VAT rate in January', action: 'Hide'},
] as const;
export function Notices() {
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const shown = NOTICES.filter(({id}) => !hidden.includes(id));
  return <Card>
    <CardHeader><CardTitle><h3>Today at Tally</h3></CardTitle></CardHeader>
    <CardContent><div className="flex flex-col gap-2">
      {shown.map(({id, tone, text, action}) => <Notice key={id} tone={tone} actionLayout="separate" action={{label: action, onPress: () => setHidden(all => [...all, id])}}>{text}</Notice>)}
      {shown.length === 0 && <Notice tone="neutral" actionLayout="separate" action={{label: 'Show again', onPress: () => setHidden([])}}>All done for today</Notice>}
    </div></CardContent>
  </Card>;
}

export function DeliveryTime() {
  const [time, setTime] = useState('morning');
  return <Card>
    <CardHeader><CardTitle><h3>Delivery on 31 Dec 2026</h3></CardTitle></CardHeader>
    <CardContent><RadioCardGroup aria-label="Delivery time" value={time} onChange={setTime}>
      <RadioCard value="morning" title="Morning" description="09:00 to 11:00" trailing="€6.50" />
      <RadioCard value="day" title="During the day" description="09:00 to 18:00" trailing="€4.00" />
      <RadioCard value="pickup" title="Pick up" description="At our studio" trailing="Free" />
    </RadioCardGroup></CardContent>
  </Card>;
}

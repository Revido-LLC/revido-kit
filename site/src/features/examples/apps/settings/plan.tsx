'use client';

import {useState} from 'react';
import {Amount, Breakdown, Button, Card, Meter, RadioCard, RadioCardGroup, SectionHeading, SegmentedControl, toast} from '@revido/kit';
import {PLANS, type PlanId} from './data';

const EUR = {style: 'currency', currency: 'EUR'} as const;

export function Plan({plan, people, onChange}: {plan: PlanId; people: number; onChange: (plan: PlanId) => void}) {
  const [chosen, setChosen] = useState<PlanId>(plan);
  const [period, setPeriod] = useState<'month' | 'year'>('month');
  const next = PLANS.find(({id}) => id === chosen)!;
  const current = PLANS.find(({id}) => id === plan)!;
  const months = period === 'year' ? 10 : 1;
  const tooSmall = people > next.seats;
  return <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
    <Card padding="lg"><div className="flex flex-col gap-5">
      <SectionHeading title="Plan" description="Change it whenever you like." actions={<SegmentedControl aria-label="Pay per" size="sm" value={period} onChange={setPeriod} options={[{value: 'month', label: 'Month'}, {value: 'year', label: 'Year'}]} />} />
      <RadioCardGroup aria-label="Plan" value={chosen} onChange={value => setChosen(value as PlanId)} isInvalid={tooSmall} errorMessage={`${people} people are in your team. ${next.name} has room for ${next.seats}.`}>
        {PLANS.map(item => <RadioCard key={item.id} value={item.id} title={item.name} description={item.text} trailing={<Amount value={item.price * months} format={{...EUR, maximumFractionDigits: 0}} />} />)}
      </RadioCardGroup>
      <div><Button disabled={chosen === plan || tooSmall} onPress={() => {onChange(chosen); toast.success(`You are on ${next.name} now`, {toasterId: 'settings'});}}>{chosen === plan ? 'This is your plan' : `Change to ${next.name}`}</Button></div>
    </div></Card>
    <div className="flex flex-col gap-4">
      <Card padding="lg"><div className="flex flex-col gap-5"><SectionHeading title="In use" />
        <Meter label="People" value={people} max={current.seats} valueText={`${people} of ${current.seats}`} showLegend={false} />
        <Meter label="Coolers" value={4} max={6} valueText="4 of 6" showLegend={false} />
      </div></Card>
      <Card padding="lg"><div className="flex flex-col gap-4"><SectionHeading title="Next invoice" description="On 1 Jan 2027" />
        <Breakdown aria-label="Next invoice" lines={[{id: 'plan', label: next.name, value: <Amount value={next.price * months} format={EUR} />}, {id: 'tax', label: 'Tax 21%', operator: 'plus', value: <Amount value={next.price * months * 0.21} format={EUR} />}]} result={{id: 'total', label: 'Total', value: <Amount value={next.price * months * 1.21} format={EUR} />}} />
      </div></Card>
    </div>
  </div>;
}

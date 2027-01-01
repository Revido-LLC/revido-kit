'use client';

import {useState} from 'react';
import {Button, Card, CurrencyField, Dialog, DialogBody, DialogClose, DialogFooter, DialogHeader, DialogTitle, Icon, Meter, PersonName, SectionHeading, Switch} from '@revido/kit';
import {CreditCard} from 'lucide-react';
import {euro, type PayCard} from './data';

export function Cards({cards, onChange}: {cards: readonly PayCard[]; onChange: (id: string, change: Partial<PayCard>) => void}) {
  const [editing, setEditing] = useState<string | null>(null);
  const card = cards.find(({id}) => id === editing);
  return <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
    {cards.map(item => {
      const share = item.spent / item.limit;
      return <Card key={item.id} padding="lg"><div className="flex flex-col gap-6">
        <div className="flex items-start justify-between gap-3"><SectionHeading title={item.name} description={`Ends in ${item.end}`} /><Icon as={CreditCard} size="xl" tone="tertiary" /></div>
        <PersonName name={item.who} />
        <Meter label="Spent this month" value={item.spent} max={item.limit} valueText={`${euro(item.spent)} of ${euro(item.limit)}`} showLegend={false} segments={[{id: 'spent', label: 'Spent', value: item.spent, tone: item.frozen ? 'neutral' : share > 0.85 ? 'warning' : 'primary'}]} />
        <div className="flex items-center justify-between gap-3">
          <Switch isSelected={item.frozen} onChange={frozen => onChange(item.id, {frozen})}>Frozen</Switch>
          <Button size="sm" variant="outline" aria-label={`Change the limit of ${item.name}`} onPress={() => setEditing(item.id)}>Change limit</Button>
        </div>
      </div></Card>;
    })}
    {card && <LimitDialog key={card.id} card={card} onClose={() => setEditing(null)} onSave={limit => {onChange(card.id, {limit}); setEditing(null);}} />}
  </div>;
}

function LimitDialog({card, onSave, onClose}: {card: PayCard; onSave: (limit: number) => void; onClose: () => void}) {
  const [limit, setLimit] = useState<number | null>(card.limit);
  const low = limit === null || limit < card.spent;
  return <Dialog isOpen size="sm" onOpenChange={open => {if (!open) onClose();}}>
    <form className="contents" onSubmit={event => {event.preventDefault(); if (!low) onSave(limit);}}>
      <DialogHeader><DialogTitle>Limit for {card.name}</DialogTitle></DialogHeader>
      <DialogBody><CurrencyField label="Per month" currency="EUR" value={limit} onChange={setLimit} isInvalid={low} errorMessage={`At least ${euro(card.spent)}, the amount that is already spent.`} /></DialogBody>
      <DialogFooter><DialogClose>Cancel</DialogClose><Button type="submit" disabled={low}>Save limit</Button></DialogFooter>
    </form>
  </Dialog>;
}

'use client';

import {useState} from 'react';
import {Amount, Button, Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle, Checkbox, DateText, defineStatuses, DescriptionList, KitProvider, NumberField, PersonName, Select, Status, type KitMessages} from '@revido/kit';
import styles from './docs.module.css';

export interface SampleWords {
  locale: string;
  dir: 'ltr' | 'rtl';
  messages?: KitMessages;
  order: string; flowers: string; delivery: string; total: string; isNew: string; isPacked: string; pack: string; unpack: string;
  change: string; bunches: string; time: string; morning: string; afternoon: string; evening: string; note: string; save: string; saved: string;
}

export const ENGLISH: SampleWords = {
  locale: 'en-GB', dir: 'ltr',
  order: 'Order PS-104', flowers: 'Winter white, large', delivery: 'Delivery', total: 'Total', isNew: 'New', isPacked: 'Packed', pack: 'Mark as packed', unpack: 'Unpack again',
  change: 'Change the order', bunches: 'Bunches', time: 'Delivery time', morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', note: 'Add a handwritten card', save: 'Save changes', saved: 'Saved',
};

/** Two cards of Petal & Stem, a flower shop. Each picture on the page shows these same two, so only what the step changed is different. `short` shows the first. */
export function Sample({words = ENGLISH, short}: {words?: SampleWords; short?: boolean}) {
  const [packed, setPacked] = useState(false);
  const [bunches, setBunches] = useState(3);
  const [saved, setSaved] = useState(false);
  const statuses = defineStatuses({new: {label: words.isNew, tone: 'info'}, packed: {label: words.isPacked, tone: 'success'}});
  return <KitProvider motion={false} locale={words.locale} messages={words.messages}>
    <div className={styles.sample} dir={words.dir} lang={words.locale}>
      <Card>
        <CardHeader>
          <CardTitle>{words.order}</CardTitle>
          <CardAction><Status of={statuses} value={packed ? 'packed' : 'new'} /></CardAction>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-5">
          <PersonName name="Nora Lind" description={words.flowers} />
          <DescriptionList columns={2} items={[
            {term: words.delivery, details: <DateText value="2026-12-30" format="date" />},
            {term: words.total, details: <Amount value={bunches * 16} format={{style: 'currency', currency: 'EUR'}} />},
          ]} />
        </CardContent>
        <CardFooter><Button variant={packed ? 'outline' : 'primary'} onPress={() => setPacked(!packed)}>{packed ? words.unpack : words.pack}</Button></CardFooter>
      </Card>
      {!short && <Card>
        <CardHeader><CardTitle>{words.change}</CardTitle></CardHeader>
        <CardContent className="flex flex-1 flex-col gap-4">
          <div className={styles.fields}>
            <NumberField label={words.bunches} value={bunches} onChange={value => {setBunches(value); setSaved(false);}} minValue={1} maxValue={20} showStepper />
            <Select label={words.time} defaultSelectedKey="morning" items={[{id: 'morning', label: words.morning}, {id: 'afternoon', label: words.afternoon}, {id: 'evening', label: words.evening}]} />
          </div>
          <Checkbox defaultSelected onChange={() => setSaved(false)}>{words.note}</Checkbox>
        </CardContent>
        <CardFooter><Button variant="outline" onPress={() => setSaved(true)}>{saved ? words.saved : words.save}</Button></CardFooter>
      </Card>}
    </div>
  </KitProvider>;
}

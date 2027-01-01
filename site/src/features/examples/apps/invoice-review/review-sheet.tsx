'use client';

import {useState} from 'react';
import {Amount, Breakdown, Button, Callout, DateText, Icon, NumberField, SectionHeading, Select, Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter, SheetHeader, SheetTitle, TextField} from '@revido/kit';
import {Plus, Trash2} from 'lucide-react';
import {EUR, TAX, grossOf, invoiceStatuses, netOf, type Invoice, type InvoiceStatus, type Line} from './data';

/** Check and change one invoice. The paper beside the form shows what the client gets. */
export function ReviewSheet({invoice, onSave, onClose}: {invoice: Invoice; onSave: (change: Pick<Invoice, 'reference' | 'status' | 'lines'>) => void; onClose: () => void}) {
  const [reference, setReference] = useState(invoice.reference);
  const [status, setStatus] = useState<InvoiceStatus>(invoice.status);
  const [lines, setLines] = useState(invoice.lines);
  const [tried, setTried] = useState(false);
  const needsReference = (status === 'ready' || status === 'sent') && !reference.trim();
  const change = (id: string, values: Partial<Line>) => setLines(all => all.map(line => line.id === id ? {...line, ...values} : line));
  return <Sheet isOpen size="xl" onOpenChange={open => {if (!open) onClose();}}>
    <form className="contents" noValidate onSubmit={event => {
      event.preventDefault();
      setTried(true);
      if (!needsReference) onSave({reference: reference.trim(), status, lines: lines.filter(line => line.text.trim())});
    }}>
      <SheetHeader><SheetTitle>Review {invoice.id}</SheetTitle><SheetDescription>{invoice.client}, {invoice.city}</SheetDescription></SheetHeader>
      <SheetBody>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-5">
            {invoice.question && status === invoice.status && <Callout tone="warning" title="Please check" description={invoice.question} density="compact" />}
            <TextField label="Billing reference" autoFocus value={reference} onChange={setReference} isInvalid={tried && needsReference} errorMessage="Add a reference before this invoice can go out." />
            <Select label="Invoice status" items={invoiceStatuses.values.map(id => ({id, label: invoiceStatuses.label(id)}))} selectedKey={status} onSelectionChange={key => setStatus(key as InvoiceStatus)} />
            <fieldset className="flex min-w-0 flex-col gap-3">
              <legend className="contents"><SectionHeading level={3} size="sm" title="Lines" count={lines.length} /></legend>
              {lines.map((line, index) => <div key={line.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-2 border-t border-border-subtle pt-3">
                <TextField className="col-span-3" aria-label={`Line ${index + 1}, text`} placeholder="What did you do?" value={line.text} onChange={text => change(line.id, {text})} />
                <NumberField aria-label={`Line ${index + 1}, hours`} minValue={0} step={0.5} value={line.hours} onChange={hours => change(line.id, {hours: hours || 0})} endAdornment="hours" />
                <NumberField aria-label={`Line ${index + 1}, price per hour`} minValue={0} value={line.rate} onChange={rate => change(line.id, {rate: rate || 0})} startAdornment="€" />
                <Button variant="quiet" size="icon" aria-label={`Remove line ${index + 1}`} disabled={lines.length === 1} onPress={() => setLines(all => all.filter(({id}) => id !== line.id))}><Icon as={Trash2} /></Button>
              </div>)}
              <div><Button variant="outline" size="sm" onPress={() => setLines(all => [...all, {id: `new-${all.length}-${invoice.id}`, text: '', hours: 1, rate: 90}])}><Icon as={Plus} size="sm" />Add a line</Button></div>
            </fieldset>
          </div>
          <Paper invoice={invoice} reference={reference} lines={lines} />
        </div>
      </SheetBody>
      <SheetFooter><SheetClose>Cancel</SheetClose><Button type="submit">Save invoice</Button></SheetFooter>
    </form>
  </Sheet>;
}

function Paper({invoice, reference, lines}: {invoice: Invoice; reference: string; lines: readonly Line[]}) {
  const net = netOf(lines);
  return <section aria-label="Preview for the client" className="flex min-w-0 flex-col gap-8 self-start rounded-card border border-border bg-background-raised p-6">
    <div className="flex justify-between gap-4"><strong className="text-lg">Ledgerline</strong><span className="text-foreground-secondary">{invoice.id}</span></div>
    <div className="grid grid-cols-2 gap-4">
      <div className="flex flex-col gap-0.5"><span className="text-xs text-foreground-secondary">To</span><span>{invoice.client}</span><span>{invoice.city}</span></div>
      <div className="flex flex-col gap-0.5"><span className="text-xs text-foreground-secondary">Due</span><DateText value={invoice.due} format="date" /><span className="truncate">{reference || 'No reference'}</span></div>
    </div>
    <Breakdown aria-label="Amount" subtotalAfter={[lines.at(-1)!.id]} lines={[
      ...lines.map(line => ({id: line.id, label: line.text || 'New line', value: <Amount value={line.hours * line.rate} format={EUR} />})),
      {id: 'net', label: 'Without tax', value: <Amount value={net} format={EUR} />}, {id: 'tax', label: 'Tax 21%', operator: 'plus' as const, value: <Amount value={net * TAX} format={EUR} />},
    ]} result={{id: 'total', label: 'Total', value: <Amount value={grossOf(lines)} format={EUR} />}} />
  </section>;
}

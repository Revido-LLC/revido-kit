'use client';

import {useState} from 'react';
import {Amount, Button, DataTable, DateText, EmptyState, SegmentedControl, Status, createDataTableColumnHelper} from '@revido/kit';
import {EUR, paymentStatuses, type Invoice, type PaymentStatus} from './data';

const column = createDataTableColumnHelper<Invoice>();

/** Who still has to pay. A reminder can be sent once. */
export function Invoices({invoices, onRemind, onPaid}: {invoices: readonly Invoice[]; onRemind: (id: string) => void; onPaid: (id: string) => void}) {
  const [show, setShow] = useState<PaymentStatus | 'all'>('late');
  const count = (status: PaymentStatus) => invoices.filter(invoice => invoice.status === status).length;
  const columns = column.columns([
    column.accessor('client', {header: 'Client', enableSorting: true}),
    column.accessor('id', {header: 'Number'}),
    column.accessor('due', {header: 'Due', enableSorting: true, cell: ({getValue}) => <DateText value={getValue()} format="date" />}),
    column.accessor('status', {header: 'Status', cell: ({getValue}) => <Status of={paymentStatuses} value={getValue()} />}),
    column.accessor('amount', {header: 'Amount', cell: ({getValue}) => <Amount value={getValue()} format={EUR} />}),
    column.display({id: 'actions', header: 'Actions', cell: ({row: {original: invoice}}) => invoice.status === 'paid' ? null : <div className="flex justify-end gap-2">
      {invoice.status === 'late' && <Button size="sm" variant="outline" disabled={invoice.reminded} onPress={() => onRemind(invoice.id)}>{invoice.reminded ? 'Reminded' : 'Remind'}</Button>}
      <Button size="sm" variant="secondary" onPress={() => onPaid(invoice.id)}>Mark paid</Button>
    </div>}),
  ]);
  return <div className="flex flex-col gap-3">
    <div className="max-w-full overflow-x-auto"><SegmentedControl aria-label="Invoices to show" size="sm" value={show} onChange={setShow} options={[
      {value: 'late', label: `Late ${count('late')}`}, {value: 'pending', label: `Pending ${count('pending')}`}, {value: 'paid', label: `Paid ${count('paid')}`}, {value: 'all', label: 'All'},
    ]} /></div>
    <DataTable aria-label="Invoices" data={invoices.filter(invoice => show === 'all' || invoice.status === show)} columns={columns} columnAlign={{amount: 'end', actions: 'end'}} narrowColumns={{amount: 'end', actions: 'end'}} hidePagination
      emptyState={<EmptyState headingLevel={2} density="compact" icon="check" title={show === 'late' ? 'Nobody is late' : 'Nothing here'} />} />
  </div>;
}

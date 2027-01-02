'use client';

import {useState} from 'react';
import {
  Amount, Badge, BulkActionBar, Button, DataTable, DateText, EmptyState, Icon, PageBar, PageContent, PageProvider, PersonName, SearchField, SegmentedControl, StatCard, Status, Toaster, ViewToolbar,
  createDataTableColumnHelper, toast,
} from '@revido/kit';
import {FileCheck2, ReceiptText, SearchX, Send} from 'lucide-react';
import {AppLogo, LoadError, Screen, type AppProps} from '../shared';
import {EUR, INVOICES, grossOf, invoiceStatuses, type Invoice, type InvoiceStatus} from './data';
import {ReviewSheet} from './review-sheet';

const TOASTS = {toasterId: 'invoice-review'};
const column = createDataTableColumnHelper<Invoice>();
const COLUMNS = column.columns([
  column.accessor('id', {header: 'Invoice', enableSorting: true}),
  column.accessor('client', {header: 'Client', enableSorting: true, cell: ({getValue}) => <PersonName name={getValue()} shape="company" />}),
  column.accessor('reference', {header: 'Reference', cell: ({getValue}) => getValue() || <Badge size="sm" tone="warning">Missing</Badge>}),
  column.accessor('due', {header: 'Due', enableSorting: true, cell: ({getValue}) => <DateText value={getValue()} format="date" />}),
  column.accessor('status', {header: 'Status', cell: ({getValue}) => <Status of={invoiceStatuses} value={getValue()} variant="badge" size="sm" />}),
  column.accessor(row => grossOf(row.lines), {id: 'amount', header: 'Amount', enableSorting: true, cell: ({getValue}) => <Amount value={getValue()} format={EUR} />}),
]);

const countOf = (count: number) => `${count} ${count === 1 ? 'invoice' : 'invoices'}`;

export function InvoiceReviewApp({status = 'ready', onRetry}: AppProps) {
  const [invoices, setInvoices] = useState(INVOICES);
  const [show, setShow] = useState<InvoiceStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [selection, setSelection] = useState<Record<string, true>>({});
  const own = status === 'empty' ? [] : invoices;
  const open = own.find(({id}) => id === openId);
  const shown = own.filter(invoice => (show === 'all' || invoice.status === show) && `${invoice.id} ${invoice.client} ${invoice.reference}`.toLowerCase().includes(query.trim().toLowerCase()));
  const chosen = own.filter(({id}) => selection[id]);
  const sendable = chosen.filter(invoice => invoice.status === 'ready');
  const total = (state: InvoiceStatus) => own.filter(invoice => invoice.status === state).reduce((sum, {lines}) => sum + grossOf(lines), 0);

  function send(list: readonly Invoice[]) {
    const ids = new Set(list.map(({id}) => id));
    setInvoices(all => all.map(invoice => ids.has(invoice.id) ? {...invoice, status: 'sent'} : invoice));
    setSelection({});
    toast.success(list.length === 1 ? `${list[0]!.id} sent` : `${list.length} invoices sent`, {...TOASTS, action: {label: 'Undo', onClick: () => setInvoices(all => all.map(invoice => ids.has(invoice.id) ? {...invoice, status: 'ready'} : invoice))}});
  }
  const ready = own.filter(invoice => invoice.status === 'ready');

  return <Screen><PageProvider><div className="flex min-w-0 flex-1 flex-col">
    <PageBar crumbs={[{label: 'Invoice review'}]} leading={<div className="flex items-center border-e border-border-subtle pe-4"><AppLogo icon={ReceiptText} name="Tally" /></div>}
      trailing={<Button size="sm" disabled={ready.length === 0} onPress={() => send(ready)}><Icon as={Send} size="sm" />Send {ready.length} ready</Button>} />
    <PageContent>
      {status === 'error' ? <LoadError what="Your invoices" onRetry={onRetry} /> : <div className="flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{invoiceStatuses.values.map(state => <StatCard key={state} label={invoiceStatuses.label(state)} value={status === 'loading' ? '–' : <Amount value={total(state)} format={{...EUR, maximumFractionDigits: 0}} />} detail={countOf(own.filter(invoice => invoice.status === state).length)} />)}</div>
        <ViewToolbar aria-label="Invoices" actions={<div className="max-w-full overflow-x-auto"><SegmentedControl aria-label="Status to show" size="sm" value={show} onChange={setShow} options={[{value: 'all', label: 'All'}, ...invoiceStatuses.values.map(value => ({value, label: invoiceStatuses.label(value)}))]} /></div>}>
          <SearchField size="sm" aria-label="Search invoices" placeholder="Client, number, reference" value={query} onChange={setQuery} />
        </ViewToolbar>
        <DataTable aria-label="Invoices" data={shown} columns={COLUMNS} columnAlign={{amount: 'end'}} narrowColumns={{client: 'title', amount: 'end', status: 'end', reference: 'labelled', due: 'labelled'}} hidePagination loading={status === 'loading'}
          selectable getRowLabel={invoice => invoice.id} rowSelection={selection} onRowSelectionChange={setSelection} hideSelectionSummary onRowAction={invoice => setOpenId(invoice.id)}
          emptyState={own.length ? <EmptyState headingLevel={2} density="compact" icon={SearchX} title="No invoice fits" actionLabel="Show all invoices" actionVariant="outline" onAction={() => {setShow('all'); setQuery('');}} /> : <EmptyState headingLevel={2} icon={FileCheck2} title="Nothing to review" description="New invoices wait here for a second pair of eyes." />} />
      </div>}
    </PageContent>
    <BulkActionBar count={chosen.length} onClear={() => setSelection({})} actions={<Button size="sm" disabled={sendable.length === 0} disabledReason="Only invoices that are ready can go out" onPress={() => send(sendable)}><Icon as={Send} size="sm" />{sendable.length ? `Send ${sendable.length}` : 'Send'}</Button>} />
    {open && <ReviewSheet key={open.id} invoice={open} onClose={() => setOpenId(null)} onSave={change => {setInvoices(all => all.map(invoice => invoice.id === open.id ? {...invoice, ...change} : invoice)); setOpenId(null); toast.success(`${open.id} saved`, TOASTS);}} />}
    <Toaster id={TOASTS.toasterId} />
  </div></PageProvider></Screen>;
}

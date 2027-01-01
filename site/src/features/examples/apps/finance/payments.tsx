'use client';

import {useState} from 'react';
import {
  Amount, BulkActionBar, Button, DataTable, DateText, EmptyState, FilterButton, FilterChips, Icon, SearchField, Select, Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter, SheetHeader,
  SheetTitle, Status, TextField, DescriptionList, ViewToolbar, createDataTableColumnHelper, toast, type FilterField, type FilterValue,
} from '@revido/kit';
import {Download, SearchX} from 'lucide-react';
import {ACCOUNTS, CATEGORIES, EUR, paymentStatuses, type Payment} from './data';

const column = createDataTableColumnHelper<Payment>();
const COLUMNS = column.columns([
  column.accessor('who', {header: 'From or to', enableSorting: true}),
  column.accessor('date', {header: 'Date', enableSorting: true, cell: ({getValue}) => <DateText value={getValue()} format="date" />}),
  column.accessor('category', {header: 'Category'}),
  column.accessor('account', {header: 'Account'}),
  column.accessor('status', {header: 'Status', cell: ({getValue}) => <Status of={paymentStatuses} value={getValue()} />}),
  column.accessor('amount', {header: 'Amount', enableSorting: true, cell: ({getValue}) => <Amount value={getValue()} format={EUR} />}),
]);
const named = (names: readonly string[]) => names.map(name => ({value: name, label: name}));
const FIELDS: FilterField[] = [
  {id: 'status', label: 'Status', options: paymentStatuses.values.map(value => ({value, label: paymentStatuses.label(value)}))},
  {id: 'account', label: 'Account', options: named(ACCOUNTS)},
  {id: 'category', label: 'Category', options: named(CATEGORIES)},
];

/** The rows a person chose, as a file the browser saves. */
function download(rows: readonly Payment[]) {
  const text = ['Date,Name,Category,Account,Amount', ...rows.map(row => [row.date, `"${row.who}"`, row.category, row.account, row.amount].join(','))].join('\n');
  const url = URL.createObjectURL(new Blob([text], {type: 'text/csv'}));
  Object.assign(document.createElement('a'), {href: url, download: 'payments.csv'}).click();
  URL.revokeObjectURL(url);
  toast.success(`${rows.length} payments exported`, {toasterId: 'finance'});
}

export function Payments({payments, onOpen}: {payments: readonly Payment[]; onOpen: (id: string) => void}) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<FilterValue>({});
  const [selection, setSelection] = useState<Record<string, true>>({});
  const shown = payments.filter(payment => `${payment.who} ${payment.reference}`.toLowerCase().includes(query.trim().toLowerCase())
    && FIELDS.every(({id}) => {const filter = filters[id]; return !filter?.values.length || filter.values.includes(payment[id as 'status' | 'account' | 'category']) !== (filter.operator === 'is-not');}));
  const chosen = payments.filter(({id}) => selection[id]);
  return <div className="flex flex-col gap-3">
    <ViewToolbar aria-label="Payments" filters={<FilterChips fields={FIELDS} value={filters} onChange={setFilters} />} actions={<Button size="sm" variant="outline" onPress={() => download(shown)}><Icon as={Download} size="sm" />Export</Button>}>
      <SearchField size="sm" aria-label="Search payments" placeholder="Name or reference" value={query} onChange={setQuery} />
      <FilterButton fields={FIELDS} value={filters} onChange={setFilters} />
    </ViewToolbar>
    <DataTable aria-label="Payments" data={shown} columns={COLUMNS} columnAlign={{amount: 'end'}} narrowColumns={{amount: 'end', account: 'hidden'}} pageSize={10} itemLabel="payments" density="compact"
      selectable getRowLabel={payment => `${payment.who}, ${payment.date}`} rowSelection={selection} onRowSelectionChange={setSelection} hideSelectionSummary onRowAction={payment => onOpen(payment.id)}
      emptyState={<EmptyState headingLevel={2} density="compact" icon={SearchX} title="No payment fits" actionLabel="Show all payments" actionVariant="outline" onAction={() => {setQuery(''); setFilters({});}} />} />
    <BulkActionBar count={chosen.length} onClear={() => setSelection({})} actions={<Button size="sm" onPress={() => {download(chosen); setSelection({});}}><Icon as={Download} size="sm" />Export</Button>} />
  </div>;
}

export function PaymentSheet({payment, onSave, onClose}: {payment: Payment; onSave: (change: Pick<Payment, 'category' | 'reference'>) => void; onClose: () => void}) {
  return <Sheet isOpen onOpenChange={open => {if (!open) onClose();}}>
    <form className="contents" onSubmit={event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      onSave({category: String(form.get('category')), reference: String(form.get('reference')).trim()});
    }}>
      <SheetHeader><SheetTitle>{payment.who}</SheetTitle><SheetDescription>{payment.id}</SheetDescription></SheetHeader>
      <SheetBody>
        <div className="flex flex-col gap-6">
          <div className="text-2xl font-semibold"><Amount value={payment.amount} format={EUR} signDisplay="exceptZero" /></div>
          <DescriptionList items={[{term: 'Date', details: <DateText value={payment.date} format="date" />}, {term: 'Account', details: payment.account}, {term: 'Status', details: <Status of={paymentStatuses} value={payment.status} />}]} />
          <Select name="category" label="Category" items={CATEGORIES.map(name => ({id: name, label: name}))} defaultSelectedKey={payment.category} />
          <TextField name="reference" label="Reference" defaultValue={payment.reference} isRequired errorMessage="Every payment needs a reference." />
        </div>
      </SheetBody>
      <SheetFooter><SheetClose>Cancel</SheetClose><Button type="submit">Save</Button></SheetFooter>
    </form>
  </Sheet>;
}

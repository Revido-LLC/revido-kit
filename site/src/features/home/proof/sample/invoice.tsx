import {Amount, DateText, Status, createDataTableColumnHelper, defineStatuses} from '@revido/kit';

const statuses = defineStatuses({open: {label: 'Open', tone: 'info'}, late: {label: 'Late', tone: 'danger'}, paid: {label: 'Paid', tone: 'success'}});

export interface Invoice {
  id: string;
  customer: string;
  due: string;
  status: 'open' | 'late' | 'paid';
  amount: number;
}

const column = createDataTableColumnHelper<Invoice>();
export const columns = column.columns([
  column.accessor('customer', {header: 'Customer'}),
  column.accessor('due', {header: 'Due', cell: ({getValue}) => <DateText value={getValue()} format="date" />}),
  column.accessor('status', {header: 'Status', cell: ({getValue}) => <Status of={statuses} value={getValue()} variant="label" />}),
  column.accessor('amount', {header: 'Amount', cell: ({getValue}) => <Amount value={getValue()} format={{style: 'currency', currency: 'EUR'}} />}),
]);

/** Saves the invoices as a file a spreadsheet can open. */
export function download(invoices: Invoice[]) {
  const rows = invoices.map(({id, customer, due, status, amount}) => [id, customer, due, status, amount].join(','));
  const url = URL.createObjectURL(new Blob([['Number,Customer,Due,Status,Amount', ...rows].join('\n')], {type: 'text/csv'}));
  Object.assign(document.createElement('a'), {href: url, download: 'invoices.csv'}).click();
  URL.revokeObjectURL(url);
}

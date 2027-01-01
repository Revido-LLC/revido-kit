'use client';

import {useState} from 'react';
import {
  Amount, Badge, Button, Checkbox, DataTable, EmptyState, NumberField, SearchField, Select,
  Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter, SheetHeader,
  SheetTitle, TextField, createDataTableColumnHelper,
} from '@revido/kit';
import {InboxDemo} from './inbox-demo';
import type {WorkflowSlug} from './workflow-examples';
import styles from '../../app/examples/examples.module.css';

const invoiceStatuses = [
  {id: 'draft', label: 'Draft', tone: 'neutral'},
  {id: 'review', label: 'In review', tone: 'warning'},
  {id: 'ready', label: 'Ready to send', tone: 'success'},
] as const;

const invoiceStatusOptions = invoiceStatuses.map(({id, label}) => ({id, label}));

type Invoice = {
  id: string;
  client: string;
  reference: string;
  amount: number;
  status: typeof invoiceStatuses[number];
};

const invoices: Invoice[] = [
  {id: 'INV-1042', client: 'Cedar & Pine', reference: 'PO-125', amount: 2400, status: invoiceStatuses[0]},
  {id: 'INV-1043', client: 'Northline Press', reference: 'PO-101', amount: 875, status: invoiceStatuses[1]},
  {id: 'INV-1044', client: 'Glasshouse Studio', reference: 'Retainer', amount: 1250, status: invoiceStatuses[2]},
];

const invoiceColumn = createDataTableColumnHelper<Invoice>();
const invoiceColumns = invoiceColumn.columns([
  invoiceColumn.accessor('id', {
    header: 'Invoice',
    cell: ({row}) => <div className={styles.workflowCell}><strong>{row.original.id}</strong><span>{row.original.client}</span></div>,
  }),
  invoiceColumn.accessor('amount', {header: 'Amount', cell: ({getValue}) => <Amount value={getValue()} format={{style: 'currency', currency: 'EUR'}} />}),
  invoiceColumn.accessor('status', {
    header: 'Status', cell: ({getValue}) => <Badge size="sm" variant="soft" tone={getValue().tone}>{getValue().label}</Badge>,
  }),
]);

function InvoiceReview() {
  const [rows, setRows] = useState(invoices);
  const [selected, setSelected] = useState<Invoice | null>(null);

  return <>
    <DataTable aria-label="Invoices" data={rows} columns={invoiceColumns} emptyState={<EmptyState density="compact" icon="inbox" title="No invoices yet" description="New invoices wait here for your review." />} hidePagination onRowAction={setSelected} />
    {selected && <Sheet isOpen onOpenChange={open => {if (!open) setSelected(null);}}>
      {({close}) => <form className="contents" onSubmit={event => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const status = invoiceStatuses.find(option => option.id === form.get('status')) ?? selected.status;
        const reference = String(form.get('reference') ?? '').trim();
        setRows(current => current.map(row => row.id === selected.id ? {...row, reference, status} : row));
        close();
      }}>
        <SheetHeader>
          <SheetTitle>Review {selected.id}</SheetTitle>
          <SheetDescription>{selected.client} · Sample invoice</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <TextField name="reference" label="Billing reference" defaultValue={selected.reference} autoFocus />
          <Select name="status" label="Invoice status" items={invoiceStatusOptions} defaultSelectedKey={selected.status.id} isRequired />
        </SheetBody>
        <SheetFooter><SheetClose /><Button type="submit">Save invoice</Button></SheetFooter>
      </form>}
    </Sheet>}
  </>;
}

type AnalyticsEvent = {id: string; name: string; path: string; browser: string; time: string};
const events: AnalyticsEvent[] = [
  {id: 'ev-104', name: 'Checkout completed', path: '/checkout/success', browser: 'Firefox', time: '10:42'},
  {id: 'ev-105', name: 'Trial started', path: '/signup', browser: 'Chrome', time: '10:38'},
  {id: 'ev-106', name: 'Page viewed', path: '/pricing', browser: 'Safari', time: '10:36'},
  {id: 'ev-107', name: 'Report exported', path: '/reports', browser: 'Chrome', time: '10:34'},
];

const eventColumn = createDataTableColumnHelper<AnalyticsEvent>();
const eventColumns = eventColumn.columns([
  eventColumn.accessor('name', {header: 'Event'}),
  eventColumn.accessor('path', {header: 'Path', cell: ({getValue}) => <code>{getValue()}</code>}),
  eventColumn.accessor('time', {header: 'Time'}),
]);

function EventExplorer() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<AnalyticsEvent | null>(null);
  const filter = query.trim().toLowerCase();
  const visible = events.filter(event => [event.name, event.path, event.browser].some(value => value.toLowerCase().includes(filter)));

  return <>
    <SearchField aria-label="Search events" placeholder="Search by event, path, or browser" value={query} onChange={setQuery} />
    <DataTable aria-label="Analytics events" data={visible} columns={eventColumns} hidePagination
      onRowAction={setSelected} emptyState="No matching events." />
    {selected && <Sheet isOpen onOpenChange={open => {if (!open) setSelected(null);}}>
      <SheetHeader>
        <SheetTitle>{selected.name}</SheetTitle>
        <SheetDescription>Event properties</SheetDescription>
      </SheetHeader>
      <SheetBody>
        <dl className={styles.eventDetails}>
          <div><dt>Event ID</dt><dd><code>{selected.id}</code></dd></div>
          <div><dt>Page path</dt><dd><code>{selected.path}</code></dd></div>
          <div><dt>Browser</dt><dd>{selected.browser}</dd></div>
          <div><dt>Time (UTC)</dt><dd>{selected.time}</dd></div>
        </dl>
      </SheetBody>
      <SheetFooter><SheetClose /></SheetFooter>
    </Sheet>}
  </>;
}

type Monitor = {id: string; name: string; url: string; seconds: number; enabled: boolean; healthy: boolean};
const monitors: Monitor[] = [
  {id: 'api', name: 'Public API', url: 'https://api.example.com/health', seconds: 60, enabled: true, healthy: true},
  {id: 'web', name: 'Web storefront', url: 'https://example.com', seconds: 120, enabled: true, healthy: false},
  {id: 'staging', name: 'Staging deployment', url: 'https://staging.example.com', seconds: 300, enabled: false, healthy: true},
];

const monitorColumn = createDataTableColumnHelper<Monitor>();
const monitorColumns = monitorColumn.columns([
  monitorColumn.accessor('name', {header: 'Monitor'}),
  monitorColumn.accessor('seconds', {header: 'Interval', cell: ({getValue}) => <span>{getValue()} sec</span>}),
  monitorColumn.accessor('enabled', {
    header: 'Status',
    cell: ({row}) => {
      const {enabled, healthy} = row.original;
      return <Badge size="sm" variant="soft" tone={enabled ? (healthy ? 'success' : 'danger') : 'neutral'}>
        {enabled ? (healthy ? 'Operational' : 'Degraded') : 'Paused'}
      </Badge>;
    },
  }),
]);

function MonitorSettings() {
  const [rows, setRows] = useState(monitors);
  const [selected, setSelected] = useState<Monitor | null>(null);

  return <>
    <DataTable aria-label="Uptime monitors" data={rows} columns={monitorColumns} emptyState={<EmptyState density="compact" icon="inbox" title="No monitors yet" description="Add one to watch a service." />} hidePagination onRowAction={setSelected} />
    {selected && <Sheet isOpen onOpenChange={open => {if (!open) setSelected(null);}}>
      {({close}) => <form className="contents" onSubmit={event => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const seconds = Number(form.get('seconds'));
        if (!Number.isFinite(seconds) || seconds < 30 || seconds > 3600) return;
        const enabled = form.has('enabled');
        setRows(current => current.map(row => row.id === selected.id ? {...row, seconds, enabled} : row));
        close();
      }}>
        <SheetHeader>
          <SheetTitle>{selected.name} settings</SheetTitle>
          <SheetDescription>Changes apply to this sample monitor.</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <TextField label="Check URL" value={selected.url} isReadOnly />
          <NumberField name="seconds" label="Check interval (seconds)" minValue={30} maxValue={3600} defaultValue={selected.seconds} isRequired />
          <Checkbox name="enabled" defaultSelected={selected.enabled}>Monitoring enabled</Checkbox>
        </SheetBody>
        <SheetFooter><SheetClose /><Button type="submit">Save settings</Button></SheetFooter>
      </form>}
    </Sheet>}
  </>;
}

const demos = {inbox: InboxDemo, 'invoice-review': InvoiceReview, 'event-explorer': EventExplorer, 'monitor-settings': MonitorSettings};

export function WorkflowDemo({workflow}: {workflow: WorkflowSlug}) {
  const Demo = demos[workflow];
  return <Demo />;
}

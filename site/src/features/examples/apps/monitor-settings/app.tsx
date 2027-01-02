'use client';

import {useState} from 'react';
import {
  BarChart, Button, Callout, Card, CardContent, CardHeader, CardTitle, DataTable, EmptyState, Icon, PageBar, PageContent, PageProvider, StatCard, Status, Timeline, Toaster, createDataTableColumnHelper, toast,
} from '@revido/kit';
import {BellRing, Plus, RadioTower} from 'lucide-react';
import {AppLogo, LoadError, Screen, type AppProps} from '../shared';
import {INCIDENTS, MONITORS, NOW, RESPONSE, monitorStatuses, type Monitor} from './data';
import {MonitorSheet} from './monitor-sheet';

const TOASTS = {toasterId: 'monitor-settings'};
const uptime = (days: string) => {const checked = [...days].filter(day => day !== '.'); return checked.length ? checked.filter(day => day !== 'd').length / checked.length * 100 : 0;};
const FILLS: Record<string, string> = {u: 'bg-success', s: 'bg-warning', d: 'bg-destructive', '.': 'bg-border'};

/** The last 30 days, one bar per day. */
function Days({days}: {days: string}) {
  return <div className="flex items-center gap-3"><div role="img" aria-label={`${uptime(days).toFixed(1)}% up in the last 30 days`} className="flex h-(--size-step-5) min-w-0 flex-1 items-stretch gap-0.5">{[...days].map((day, index) => <span key={index} className={`min-w-0.5 flex-1 rounded-xs ${FILLS[day]}`} />)}</div>
    <span className="min-w-(--size-step-12) shrink-0 whitespace-nowrap text-end text-foreground-secondary tabular-nums">{uptime(days).toFixed(1)}%</span></div>;
}

const column = createDataTableColumnHelper<Monitor>();
const COLUMNS = column.columns([
  column.accessor('name', {header: 'Monitor', enableSorting: true}),
  column.accessor('days', {header: 'Last 30 days', cell: ({getValue}) => <Days days={getValue()} />}),
  column.accessor('response', {header: 'Response', enableSorting: true, cell: ({row: {original}}) => <span className="tabular-nums">{original.enabled && original.response ? `${new Intl.NumberFormat('en').format(original.response)} ms` : '–'}</span>}),
  column.accessor('seconds', {header: 'Interval', cell: ({getValue}) => <span className="tabular-nums">{getValue()} sec</span>}),
  column.accessor(row => row.enabled ? row.health : 'paused', {id: 'status', header: 'Status', cell: ({getValue}) => <Status of={monitorStatuses} value={getValue()} variant="badge" size="sm" />}),
]);

export function MonitorSettingsApp({status = 'ready', onRetry}: AppProps) {
  const [monitors, setMonitors] = useState(MONITORS);
  const [openId, setOpenId] = useState<string | null>(null);
  const own = status === 'empty' && monitors === MONITORS ? [] : monitors;
  const open = own.find(({id}) => id === openId);
  const active = own.filter(monitor => monitor.enabled);
  const trouble = active.filter(monitor => monitor.health !== 'up');

  return <Screen><PageProvider><div className="flex min-w-0 flex-1 flex-col">
    <PageBar crumbs={[{label: 'Monitors'}]} leading={<div className="flex items-center border-e border-border-subtle pe-4"><AppLogo icon={RadioTower} name="Trailhead" /></div>} trailing={<Button size="sm" onPress={() => setOpenId('new')}><Icon as={Plus} size="sm" />Add monitor</Button>} />
    <PageContent>
      {status === 'error' ? <LoadError what="Your monitors" onRetry={onRetry} />
        : own.length === 0 ? <div className="grid flex-1 place-items-center"><EmptyState headingLevel={2} icon={BellRing} title="Know it before your customers do" description="Add the address of your site. We check it every minute." actionLabel="Add monitor" onAction={() => setOpenId('new')} /></div>
          : <div className="flex flex-col gap-4">
            {status === 'ready' && trouble.map(monitor => <Callout key={monitor.id} tone="warning" title={`${monitor.name} is slow`} description="It answers, but it takes more than a second since 10:12." actions={<Button size="sm" variant="outline" onPress={() => setOpenId(monitor.id)}>Open settings</Button>} />)}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard label="Working" value={`${active.length - trouble.length} of ${active.length}`} detail="Monitors" />
              <StatCard label="Uptime" value={`${(own.reduce((sum, {days}) => sum + uptime(days), 0) / own.length).toFixed(1)}%`} detail="Last 30 days" />
              <StatCard label="Fastest" value={`${active.length ? Math.min(...active.map(({response}) => response || Infinity)) : 0} ms`} detail="Now" />
              <StatCard label="Checks today" value={new Intl.NumberFormat('en').format(Math.round(active.reduce((sum, {seconds}) => sum + 38_700 / seconds, 0)))} detail="Since midnight, UTC" />
            </div>
            <DataTable aria-label="Uptime monitors" data={own} columns={COLUMNS} columnAlign={{response: 'end', seconds: 'end'}} columnWidths={{days: {minWidth: '14rem'}}} narrowColumns={{status: 'end', response: 'hidden'}} hidePagination loading={status === 'loading'} onRowAction={monitor => setOpenId(monitor.id)} />
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <Card><CardHeader><CardTitle><h2>Web storefront, response in ms</h2></CardTitle></CardHeader><CardContent><BarChart title="Web storefront, response in ms" data={RESPONSE.map(([label, value]) => ({label, value}))} /></CardContent></Card>
              <Card><CardHeader><CardTitle><h2>What happened</h2></CardTitle></CardHeader><CardContent><Timeline items={INCIDENTS} now={NOW} timeZone="UTC" /></CardContent></Card>
            </div>
          </div>}
    </PageContent>
    {openId === 'new' && <MonitorSheet onClose={() => setOpenId(null)} onSave={values => {setMonitors([{id: `m${own.length + 1}`, health: 'up', response: 120, days: `${'.'.repeat(29)}u`, ...values}, ...own]); setOpenId(null); toast.success(`${values.name} is checked now`, TOASTS);}} />}
    {open && <MonitorSheet key={open.id} monitor={open} onClose={() => setOpenId(null)} onSave={values => {setMonitors(own.map(monitor => monitor.id === open.id ? {...monitor, ...values} : monitor)); setOpenId(null); toast.success('Settings saved', TOASTS);}}
      onDelete={() => {const before = own; setMonitors(own.filter(({id}) => id !== open.id)); setOpenId(null); toast(`${open.name} deleted`, {...TOASTS, action: {label: 'Undo', onClick: () => setMonitors(before)}});}} />}
    <Toaster id={TOASTS.toasterId} />
  </div></PageProvider></Screen>;
}

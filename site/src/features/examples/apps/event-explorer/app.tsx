'use client';

import {useEffect, useState} from 'react';
import {
  AppFrame, Badge, BarChart, Button, Card, CardAction, CardHeader, CardTitle, DataTable, DescriptionList, EmptyState, FilterButton, FilterChips, Icon, Meter, PageBar, PageContent, PageProvider, SearchField,
  SegmentedControl, Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SectionHeading, StatCard, Switch, Toaster, ViewToolbar, createDataTableColumnHelper, toast,
  type FilterField, type FilterValue,
} from '@revido/kit';
import {Activity, Copy, Radio} from 'lucide-react';
import {AppLogo, LoadError, Screen, type AppProps} from '../shared';
import {EVENTS, KINDS, RANGES, newEvent, type AnalyticsEvent} from './data';

const TOASTS = {toasterId: 'event-explorer'};
const toneOf = (kind: string) => KINDS.find(({id}) => id === kind)!.tone;
const number = (value: number) => new Intl.NumberFormat('en').format(value);
const column = createDataTableColumnHelper<AnalyticsEvent>();
const COLUMNS = column.columns([
  column.accessor('name', {header: 'Event', cell: ({row}) => <Badge size="sm" variant="plain" tone={toneOf(row.original.kind)}>{row.original.name}</Badge>}),
  column.accessor('path', {header: 'Path', cell: ({getValue}) => <code className="text-xs">{getValue()}</code>}),
  column.accessor('country', {header: 'Country'}),
  column.accessor('browser', {header: 'Browser'}),
  column.accessor('time', {header: 'Time'}),
]);
const FIELDS: FilterField[] = [
  {id: 'kind', label: 'Event', options: KINDS.map(({id, label}) => ({value: id, label}))},
  {id: 'browser', label: 'Browser', options: ['Chrome', 'Edge', 'Firefox', 'Safari'].map(name => ({value: name, label: name}))},
];

/** Counts of the events on screen, largest first. */
const countBy = (events: readonly AnalyticsEvent[], key: 'path' | 'country') => Object.entries(events.reduce<Record<string, number>>((all, event) => ({...all, [event[key]]: (all[event[key]] ?? 0) + 1}), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);

export function EventExplorerApp({status = 'ready', onRetry}: AppProps) {
  const [events, setEvents] = useState(EVENTS);
  const [live, setLive] = useState(false);
  const [range, setRange] = useState<'hours' | 'week'>('hours');
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<FilterValue>({});
  const [selected, setSelected] = useState<AnalyticsEvent | null>(null);
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => setEvents(all => [newEvent(all.length - EVENTS.length), ...all]), 2000);
    return () => clearInterval(timer);
  }, [live]);

  const own = status === 'empty' ? [] : events;
  const shown = own.filter(event => [event.name, event.path, event.browser, event.country].some(value => value.toLowerCase().includes(query.trim().toLowerCase()))
    && FIELDS.every(({id}) => {const filter = filters[id]; return !filter?.values.length || filter.values.includes(event[id as 'kind' | 'browser']) !== (filter.operator === 'is-not');}));
  const total = RANGES[range].reduce((sum, [, value]) => sum + value, 0);

  const others = own.filter(event => event.path === selected?.path && event.id !== selected.id);

  return <Screen><PageProvider><AppFrame contentAs="div">
    <PageBar crumbs={[{label: 'Events'}]} leading={<div className="flex items-center border-e border-border-subtle pe-4"><AppLogo icon={Activity} name="Trailhead" /></div>} trailing={<Switch isSelected={live} onChange={setLive}>Live</Switch>} />
    <PageContent>
      {status === 'error' ? <LoadError what="The events" onRetry={onRetry} />
        : status === 'empty' ? <div className="grid flex-1 place-items-center"><EmptyState headingLevel={2} icon={Radio} title="Waiting for the first event" description="Add the script to your site. Events appear here within a second." actionLabel="Copy the script" onAction={() => toast.success('Script copied', TOASTS)} /></div>
          : <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
              <Card>
                <CardHeader><CardTitle><h2>{number(total)} events</h2></CardTitle><CardAction><SegmentedControl aria-label="Period" size="sm" value={range} onChange={setRange} options={[{value: 'hours', label: 'Today'}, {value: 'week', label: '7 days'}]} /></CardAction></CardHeader>
                <div className="p-4"><BarChart title={range === 'hours' ? 'Events per hour' : 'Events per day'} data={RANGES[range].map(([label, value]) => ({label, value}))} valueFormat={number} highlight={range === 'hours' ? '10' : 'Wed'} /></div>
              </Card>
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-1">
                <StatCard label="Visitors now" value={live ? 38 + events.length - EVENTS.length : 38} detail="On 9 pages" />
                <StatCard label="Trials today" value="24" detail="6 more than yesterday" />
              </div>
            </div>
            <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
              <div className="flex min-w-0 flex-col gap-3">
                <ViewToolbar aria-label="Events" filters={<FilterChips fields={FIELDS} value={filters} onChange={setFilters} />}>
                  <SearchField size="sm" aria-label="Search events" placeholder="Event, path or browser" value={query} onChange={setQuery} />
                  <FilterButton fields={FIELDS} value={filters} onChange={setFilters} />
                </ViewToolbar>
                <DataTable aria-label="Analytics events" data={shown} columns={COLUMNS} loading={status === 'loading'} loadingRows={10} pageSize={10} itemLabel="events" density="compact" narrowColumns={{time: 'end', country: 'hidden'}} columnAlign={{time: 'end'}}
                  onRowAction={setSelected} emptyState="No matching events." />
              </div>
              <Card padding="md"><div className="flex flex-col gap-5">
                <SectionHeading title="Top pages" />
                {countBy(shown, 'path').map(([path, count], _, all) => <Meter key={path} label={path} value={count} max={all[0]![1]} valueText={String(count)} size="sm" tooltip={false} showLegend={false} />)}
                {shown.length === 0 && <p className="text-foreground-secondary">Nothing to count.</p>}
              </div></Card>
            </div>
          </div>}
    </PageContent>
    {selected && <Sheet isOpen onOpenChange={open => {if (!open) setSelected(null);}}>
      <SheetHeader><SheetTitle>{selected.name}</SheetTitle><SheetDescription>{selected.time} today, UTC</SheetDescription></SheetHeader>
      <SheetBody><div className="flex flex-col gap-6">
        <DescriptionList layout="inline" items={[{term: 'Event ID', details: selected.id}, {term: 'Page path', details: selected.path}, {term: 'Visitor', details: selected.visitor}, {term: 'Browser', details: selected.browser}, {term: 'Country', details: selected.country}]} />
        {Object.keys(selected.properties).length > 0 && <section className="flex flex-col gap-3"><SectionHeading level={3} size="sm" title="Properties" /><DescriptionList layout="inline" items={Object.entries(selected.properties).map(([term, details]) => ({term, details}))} /></section>}
        <section className="flex flex-col gap-3"><SectionHeading level={3} size="sm" title="Also on this page today" count={others.length} />
          {others.slice(0, 4).map(event => <div key={event.id} className="flex justify-between gap-3"><span>{event.name}</span><span className="text-foreground-secondary">{event.time}</span></div>)}
        </section>
      </div></SheetBody>
      <SheetFooter>
        <Button variant="outline" onPress={() => {void navigator.clipboard.writeText(JSON.stringify(selected, null, 2)).then(() => toast.success('Event copied as JSON', TOASTS), () => toast.error('Your browser blocked copying', TOASTS));}}><Icon as={Copy} size="sm" />Copy as JSON</Button>
        <SheetClose>Close</SheetClose>
      </SheetFooter>
    </Sheet>}
    <Toaster id={TOASTS.toasterId} />
  </AppFrame></PageProvider></Screen>;
}

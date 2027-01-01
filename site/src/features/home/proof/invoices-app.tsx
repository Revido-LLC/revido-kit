'use client';

import {memo, useMemo, useRef, useState} from 'react';
import {
  Amount, AppFrame, Button, DataTable, DateText, DescriptionList, EmptyState, FilterButton, FilterChips, Icon, KitProvider, KitViewportScope, Menu, MenuItem, MenuTrigger,
  PageBar, PageContent, PageProvider, SearchField, SectionHeading, SegmentedControl, Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarItem,
  SidebarProvider, Status, createDataTableColumnHelper, defineStatuses, type FilterValue, type KitMessages,
} from '@revido/kit';
import {ArrowLeft, ArrowLeftRight, ChartNoAxesColumn, CreditCard, FileText, Landmark, Menu as MenuIcon, Plus, SearchX} from 'lucide-react';
import {AppLogo} from '../apps/app-logo';
import {INVOICES, LOCALES, WORDS, totalOf, type Invoice, type InvoiceStatus, type Language} from './invoices-data';

const EURO = {style: 'currency', currency: 'EUR'} as const;
const PAGES = [['overview', ChartNoAxesColumn], ['payments', ArrowLeftRight], ['invoices', FileText], ['cards', CreditCard]] as const;
const AR_MESSAGES = {Sort: 'ترتيب', 'Sort by': 'ترتيب حسب', 'Search…': 'بحث…', Filters: 'عوامل التصفية'} satisfies KitMessages;
const STATUSES = ['open', 'late', 'paid'] as const;
type Choice = 'all' | InvoiceStatus;
const column = createDataTableColumnHelper<Invoice>();

/** Tally's invoices. The layout follows the width of its own window, for the Kit's parts and its own (`@container/app`), so the page around it does not matter. */
export const InvoicesApp = memo(function InvoicesApp({language, dense}: {language: Language; dense: boolean}) {
  const [invoices, setInvoices] = useState(INVOICES);
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState<InvoiceStatus[]>([]);
  const [current, setCurrent] = useState(INVOICES[0]!.id);
  const [reading, setReading] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const words = WORDS[language];

  const {columns, statuses} = useMemo(() => {
    const statuses = defineStatuses({open: {label: words.open, tone: 'info'}, late: {label: words.late, tone: 'danger'}, paid: {label: words.paid, tone: 'success'}});
    return {statuses, columns: column.columns([
      column.accessor(row => row.customer[language], {id: 'customer', header: words.customer}),
      column.accessor('id', {id: 'number', header: words.number, enableSorting: false}),
      column.accessor('due', {id: 'due', header: words.due, cell: ({getValue}) => <DateText value={getValue()} format="date" />}),
      column.accessor('status', {id: 'status', header: words.status, cell: ({getValue}) => <Status of={statuses} value={getValue()} variant="label" />}),
      column.accessor(totalOf, {id: 'amount', header: words.amount, cell: ({getValue}) => <Amount value={getValue()} format={EURO} />}),
    ])};
  }, [language, words]);

  const text = query.trim().toLowerCase();
  const found = invoices.filter(({id, customer, status}) => (!chosen.length || chosen.includes(status)) && `${id} ${customer[language]}`.toLowerCase().includes(text));
  const invoice = invoices.find(({id}) => id === current)!;
  const fields = [{id: 'status', label: words.status, negatable: false, options: STATUSES.map(value => ({value, label: words[value]}))}];
  const filters: FilterValue = {status: {values: chosen}};
  const onFilters = (next: FilterValue) => setChosen((next.status?.values ?? []) as InvoiceStatus[]);
  const choice: Choice = chosen.length === 1 ? chosen[0]! : 'all';

  // Where there is no room for both, the details take the place of the list, and the focus goes with them.
  function read(row: Invoice) {
    setCurrent(row.id);
    setReading(true);
    requestAnimationFrame(() => {if (back.current?.offsetParent) back.current.focus({preventScroll: true});});
  }
  function close() {
    setReading(false);
    requestAnimationFrame(() => list.current?.querySelector<HTMLElement>('[role=row][data-key], [role=grid]')?.focus({preventScroll: true}));
  }

  return <KitProvider motion={false} locale={LOCALES[language]} messages={language === 'ar' ? AR_MESSAGES : undefined}>
    <SidebarProvider><PageProvider>
      <KitViewportScope className="flex min-h-0 flex-1"><div className="@container/app flex min-h-0 min-w-0 flex-1" dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language}>
        <AppFrame contentAs="div" sidebar={<Sidebar role="region" aria-label="Tally" className="hidden @4xl/app:block">
          <SidebarHeader><AppLogo icon={Landmark} name="Tally" /></SidebarHeader>
          <SidebarContent aria-label={words.pages}><SidebarGroup label={words.money}>
            {PAGES.map(([id, icon]) => <SidebarItem key={id} icon={<Icon as={icon} tone="inherit" />} aria-current={id === 'invoices' ? 'true' : undefined} count={id === 'invoices' ? invoices.length : undefined}>{words[id]}</SidebarItem>)}
          </SidebarGroup></SidebarContent>
        </Sidebar>}>
          <PageBar headingLevel={3} crumbs={[{label: words.invoices}]}
            /* The Kit's sidebar folds at 768px. Beside it the table would then be a list, and below it a table again: this one folds earlier. */
            leading={<div className="@4xl/app:hidden"><MenuTrigger>
              <Button variant="ghost" size="icon-sm" aria-label={words.pages}><Icon as={MenuIcon} tone="inherit" /></Button>
              <Menu>{PAGES.map(([id, icon]) => <MenuItem key={id} id={id} textValue={words[id]}><Icon as={icon} tone="inherit" />{words[id]}</MenuItem>)}</Menu>
            </MenuTrigger></div>}
            trailing={<Button size="sm"><Icon as={Plus} size="sm" tone="inherit" />{words.newInvoice}</Button>} />
          <div className="flex min-h-0 flex-1" data-reading={reading || undefined}>
            <div ref={list} className={`flex min-h-0 min-w-0 flex-1 ${reading ? '@max-6xl/app:hidden' : ''}`}>
              <PageContent>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <div className="min-w-0 flex-1 @2xl/app:max-w-64"><SearchField aria-label={words.search} placeholder={words.search} value={query} onChange={setQuery} /></div>
                    <div data-filters="open" className="hidden @2xl/app:block">
                      <SegmentedControl<Choice> aria-label={words.status} value={choice} onChange={next => setChosen(next === 'all' ? [] : [next])} options={(['all', ...STATUSES] as const).map(value => ({value, label: words[value]}))} />
                    </div>
                    <div data-filters="folded" className="@2xl/app:hidden"><FilterButton label={words.filter} fields={fields} value={filters} onChange={onFilters} /></div>
                  </div>
                  {chosen.length ? <div className="@2xl/app:hidden"><FilterChips fields={fields} value={filters} onChange={onFilters} /></div> : null}
                  <DataTable aria-label={words.invoices} data={found} columns={columns} density={dense ? 'compact' : 'comfortable'} onRowAction={read}
                    columnAlign={{amount: 'end'}} narrowColumns={{amount: 'end', due: 'labelled'}}
                    emptyState={<EmptyState headingLevel={4} density="compact" icon={SearchX} title={words.none} description={words.noneHint} actionLabel={words.clear} actionVariant="secondary" onAction={() => {setQuery(''); setChosen([]);}} />} />
                </div>
              </PageContent>
            </div>
            <section aria-label={`${words.details} ${invoice.id}`} className={`min-h-0 min-w-0 flex-col overflow-y-auto bg-background @6xl/app:flex @6xl/app:w-80 @6xl/app:shrink-0 @6xl/app:border-s @6xl/app:border-border-subtle ${reading ? 'flex flex-1 @6xl/app:flex-none' : 'hidden'}`}>
              <div className="flex flex-col gap-5 p-5">
                <div className="flex @6xl/app:hidden"><Button ref={back} variant="ghost" size="sm" onPress={close}><Icon as={ArrowLeft} size="sm" tone="inherit" className="rtl:-scale-x-100" />{words.back}</Button></div>
                <div className="flex flex-col items-start gap-2">
                  <SectionHeading level={4} title={invoice.customer[language]} />
                  <span className="text-2xl font-semibold"><Amount value={totalOf(invoice)} format={EURO} /></span>
                  <Status of={statuses} value={invoice.status} />
                </div>
                {invoice.status === 'paid' ? null : <Actions key={invoice.id} words={words} onPaid={() => setInvoices(all => all.map(each => each.id === invoice.id ? {...each, status: 'paid'} : each))} />}
                <DescriptionList layout="inline" items={[
                  {term: words.number, details: invoice.id},
                  {term: words.sent, details: <DateText value={invoice.sent} format="date" />},
                  {term: words.due, details: <DateText value={invoice.due} format="date" />},
                  {term: words.email, details: invoice.email},
                ]} />
                <div className="flex flex-col gap-3">
                  <SectionHeading level={5} size="sm" title={words.items} />
                  <ul className="flex flex-col gap-2 text-body">
                    {invoice.lines.map(({name, amount}) => <li key={name.en} className="flex justify-between gap-4"><span className="min-w-0 text-foreground-secondary">{name[language]}</span><Amount value={amount} format={EURO} /></li>)}
                  </ul>
                </div>
              </div>
            </section>
          </div>
        </AppFrame>
      </div></KitViewportScope>
    </PageProvider></SidebarProvider>
  </KitProvider>;
});

function Actions({words, onPaid}: {words: typeof WORDS.en; onPaid: () => void}) {
  const [reminded, setReminded] = useState(false);
  return <div className="flex flex-wrap gap-2">
    <Button size="sm" onPress={onPaid}>{words.markPaid}</Button>
    <Button size="sm" variant="outline" disabled={reminded} onPress={() => setReminded(true)}>{reminded ? words.reminded : words.remind}</Button>
  </div>;
}

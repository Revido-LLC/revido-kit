'use client';

import {useState} from 'react';
import {
  Amount, AppFrame, Button, Card, ComboChart, DataTable, Icon, PageBar, PageContent, PageProvider, SectionHeading, SegmentedControl, Sidebar,
  SidebarContent, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarTrigger, StatCard, Status, createDataTableColumnHelper, defineStatuses, type ComboChartSeries,
} from '@revido/kit';
import {ArrowLeftRight, ChartNoAxesColumn, CreditCard, Download, FileText, Landmark, Wallet} from 'lucide-react';
import {AppLogo} from './app-logo';

const MONTHS = [
  ['Jan', 82, 61], ['Feb', 74, 58], ['Mar', 96, 66], ['Apr', 88, 71], ['May', 109, 69], ['Jun', 121, 78],
  ['Jul', 104, 83], ['Aug', 117, 76], ['Sep', 138, 84], ['Oct', 146, 88], ['Nov', 133, 91], ['Dec', 158, 94],
] as const;
/** An amount stays on one line, also in a narrow card. */
const AMOUNT = 'whitespace-nowrap max-sm:text-lg';
const SERIES: ComboChartSeries[] = [
  {id: 'in', label: 'Money in', mark: 'bar', tone: 1},
  {id: 'out', label: 'Money out', mark: 'line', tone: 2},
];
const euro = (value: number) => new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR', maximumFractionDigits: 0}).format(value);
const FACTS = {
  year: {balance: 412_880, in: 1_366_000, out: 919_000, late: 18_240, from: 0},
  half: {balance: 412_880, in: 796_000, out: 516_000, late: 18_240, from: 6},
} as const;

interface Payment {id: string; who: string; date: string; account: string; amount: number; status: 'Paid' | 'Pending' | 'Late'}
const PAYMENTS: Payment[] = [
  {id: '1', who: 'Fern Hill Energy', date: '28 Dec 2026', account: 'Operations', amount: -2_148.6, status: 'Paid'},
  {id: '2', who: 'Kestrel Coffee', date: '27 Dec 2026', account: 'Sales', amount: 18_900, status: 'Paid'},
  {id: '3', who: 'Port & Pine Hotel', date: '23 Dec 2026', account: 'Sales', amount: 7_320.5, status: 'Late'},
  {id: '4', who: 'Payroll December', date: '22 Dec 2026', account: 'Operations', amount: -41_250, status: 'Paid'},
  {id: '5', who: 'Nine Oaks Steel', date: '21 Dec 2026', account: 'Sales', amount: 26_480, status: 'Pending'},
];
const PAYMENT = defineStatuses({Paid: {label: 'Paid', tone: 'success'}, Pending: {label: 'Pending'}, Late: {label: 'Late', tone: 'danger'}});
const column = createDataTableColumnHelper<Payment>();
const COLUMNS = column.columns([
  column.accessor('who', {header: 'From or to'}),
  column.accessor('date', {header: 'Date', enableSorting: false}),
  column.accessor('account', {header: 'Account'}),
  column.accessor('status', {header: 'Status', cell: ({getValue}) => <Status size="sm" of={PAYMENT} value={getValue()} />}),
  column.accessor('amount', {header: 'Amount', cell: ({getValue}) => <Amount value={getValue()} format={{style: 'currency', currency: 'EUR'}} />}),
]);

export function FinanceApp() {
  const [period, setPeriod] = useState<keyof typeof FACTS>('year');
  const facts = FACTS[period];
  const periods = <SegmentedControl aria-label="Period" value={period} onChange={setPeriod} options={[{value: 'half', label: '6 months'}, {value: 'year', label: 'Year'}]} />;
  return <SidebarProvider>
    <PageProvider>
      <AppFrame
        contentAs="div"
        sidebar={<Sidebar role="region" aria-label="Tally">
          <SidebarHeader><AppLogo icon={Landmark} name="Tally" /></SidebarHeader>
          <SidebarContent aria-label="Pages of Tally">
            <SidebarGroup label="Money">
              <SidebarItem icon={<ChartNoAxesColumn />} aria-current="true">Overview</SidebarItem>
              <SidebarItem icon={<ArrowLeftRight />}>Payments</SidebarItem>
              <SidebarItem icon={<FileText />} count={4}>Invoices</SidebarItem>
              <SidebarItem icon={<CreditCard />}>Cards</SidebarItem>
            </SidebarGroup>
            <SidebarGroup label="Accounts">
              <SidebarItem icon={<Wallet />}>Operations</SidebarItem>
              <SidebarItem icon={<Wallet />}>Sales</SidebarItem>
              <SidebarItem icon={<Wallet />}>Savings</SidebarItem>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>}
      >
        <PageBar headingLevel={2} crumbs={[{label: 'Overview'}]} leading={<SidebarTrigger label="Open the menu of Tally" />} trailing={<div className="flex items-center gap-2">
          <div className="max-sm:hidden">{periods}</div>
          <Button variant="outline" size="sm"><Icon as={Download} size="sm" />Export</Button>
        </div>} />
        <PageContent>
          <div className="flex flex-col gap-4">
            {/* The bar of a phone has no room for it beside the title and the action. */}
            <div className="sm:hidden">{periods}</div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Balance" value={euro(facts.balance)} detail="3 accounts" valueClassName={AMOUNT} />
              <StatCard label="Money in" value={euro(facts.in)} detail="+12%" valueClassName={AMOUNT} />
              <StatCard label="Money out" value={euro(facts.out)} detail="+4%" valueClassName={AMOUNT} />
              <StatCard label="Late" value={euro(facts.late)} detail="4 invoices" valueClassName={`${AMOUNT} text-destructive`} />
            </div>
            <Card padding="md"><ComboChart title="Money in and out" data={MONTHS.slice(facts.from).map(([label, income, spent]) => ({label, values: {in: income * 1000, out: spent * 1000}}))} series={SERIES} valueFormat={euro} highlight="Dec" /></Card>
            <SectionHeading level={3} title="Latest payments" />
            <DataTable aria-label="Latest payments" density="compact" data={PAYMENTS} columns={COLUMNS} columnAlign={{amount: 'end'}} />
          </div>
        </PageContent>
      </AppFrame>
    </PageProvider>
  </SidebarProvider>;
}

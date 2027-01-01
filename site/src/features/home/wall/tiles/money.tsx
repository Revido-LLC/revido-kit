'use client';

import {useState} from 'react';
import {
  Amount, Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle, ComboChart, DataTable, EmptyState, SegmentedControl, Status, createDataTableColumnHelper, defineStatuses, type ComboChartSeries,
} from '@revido/kit';

const MONTHS = [
  ['Jan', 82, 61], ['Feb', 74, 58], ['Mar', 96, 66], ['Apr', 88, 71], ['May', 109, 69], ['Jun', 121, 78],
  ['Jul', 104, 83], ['Aug', 117, 76], ['Sep', 138, 84], ['Oct', 146, 88], ['Nov', 133, 91], ['Dec', 158, 94],
] as const;
const SERIES: ComboChartSeries[] = [{id: 'in', label: 'Money in', mark: 'bar', tone: 1}, {id: 'out', label: 'Money out', mark: 'line', tone: 2}];
const euro = (value: number) => new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR', maximumFractionDigits: 0}).format(value);
const PERIODS = [{value: 'first', label: 'Jan to Jun'}, {value: 'last', label: 'Jul to Dec'}] as const;

export function MoneyChart() {
  const [period, setPeriod] = useState<'first' | 'last'>('last');
  return <Card>
    <CardHeader><CardTitle size="large"><h3>Money in and out</h3></CardTitle><CardDescription>All accounts, 2026</CardDescription>
      <CardAction><SegmentedControl aria-label="Period" value={period} onChange={setPeriod} options={PERIODS} /></CardAction></CardHeader>
    <CardContent><ComboChart aria-label="Money in and out by month" data={MONTHS.slice(...(period === 'first' ? [0, 6] : [6])).map(([label, income, spent]) => ({label, values: {in: income * 1000, out: spent * 1000}}))} series={SERIES} valueFormat={euro} /></CardContent>
  </Card>;
}

interface Payment {id: string; who: string; date: string; amount: number; status: 'paid' | 'pending' | 'late'}
const PAYMENTS: Payment[] = [
  {id: '1', who: 'Fern Hill Energy', date: '28 Dec 2026', amount: -2_148.6, status: 'paid'},
  {id: '2', who: 'Kestrel Coffee', date: '27 Dec 2026', amount: 18_900, status: 'paid'},
  {id: '3', who: 'Port & Pine Hotel', date: '23 Dec 2026', amount: 7_320.5, status: 'late'},
  {id: '4', who: 'Payroll December', date: '22 Dec 2026', amount: -41_250, status: 'paid'},
  {id: '5', who: 'Nine Oaks Steel', date: '21 Dec 2026', amount: 26_480, status: 'pending'},
  {id: '6', who: 'Studio rent', date: '18 Dec 2026', amount: -3_900, status: 'paid'},
  {id: '7', who: 'Harbor Bikes', date: '16 Dec 2026', amount: 4_215, status: 'paid'},
  {id: '8', who: 'Mill Lane Bakery', date: '15 Dec 2026', amount: 1_180.75, status: 'paid'},
];
const STATUSES = defineStatuses({paid: {label: 'Paid', tone: 'success'}, pending: {label: 'Pending'}, late: {label: 'Late', tone: 'danger'}});
const column = createDataTableColumnHelper<Payment>();
const COLUMNS = column.columns([
  column.accessor('who', {header: 'From or to', enableSorting: true}),
  column.accessor('date', {header: 'Date', enableSorting: false}),
  column.accessor('status', {header: 'Status', enableSorting: true, cell: ({getValue}) => <Status of={STATUSES} value={getValue()} size="sm" />}),
  column.accessor('amount', {header: 'Amount', enableSorting: true, cell: ({getValue}) => <Amount value={getValue()} format={{style: 'currency', currency: 'EUR'}} />}),
]);
const SHOWN = [{value: 'all', label: 'All'}, {value: 'open', label: 'Open'}] as const;

export function Payments() {
  const [shown, setShown] = useState<'all' | 'open'>('all');
  return <Card className="overflow-hidden">
    <CardHeader><CardTitle size="large"><h3>Latest payments</h3></CardTitle>
      <CardAction><SegmentedControl aria-label="Payments shown" value={shown} onChange={setShown} options={SHOWN} /></CardAction></CardHeader>
    <DataTable aria-label="Latest payments" data={PAYMENTS.filter(({status}) => shown === 'all' || status !== 'paid')} columns={COLUMNS} columnAlign={{amount: 'end'}} emptyState={<EmptyState density="compact" icon="inbox" title="No payments yet" description="New payments show here the same day." />} />
  </Card>;
}

'use client';

import {useState} from 'react';
import {Amount, Button, Card, CardAction, CardContent, CardHeader, CardTitle, ComboChart, DataTable, DateText, EmptyState, Meter, SegmentedControl, StatCard, Status, createDataTableColumnHelper, type ComboChartSeries} from '@revido/kit';
import {Landmark} from 'lucide-react';
import {EUR, MONTHS, euro, paymentStatuses, type Payment} from './data';

/** An amount stays on one line, also in a narrow card. */
const AMOUNT = 'whitespace-nowrap max-sm:text-lg';
const SERIES: ComboChartSeries[] = [{id: 'in', label: 'Money in', mark: 'bar', tone: 1}, {id: 'out', label: 'Money out', mark: 'line', tone: 3}];
const PERIODS = [{value: 'half', label: '6 months'}, {value: 'year', label: 'Year'}] as const;
const column = createDataTableColumnHelper<Payment>();
const COLUMNS = column.columns([
  column.accessor('who', {header: 'From or to'}),
  column.accessor('date', {header: 'Date', cell: ({getValue}) => <DateText value={getValue()} format="date" />}),
  column.accessor('status', {header: 'Status', cell: ({getValue}) => <Status of={paymentStatuses} value={getValue()} />}),
  column.accessor('amount', {header: 'Amount', cell: ({getValue}) => <Amount value={getValue()} format={EUR} />}),
]);

export function Overview({payments, late, onPayment, onAll}: {payments: readonly Payment[]; late: {count: number; total: number}; onPayment: (id: string) => void; onAll: () => void}) {
  const [period, setPeriod] = useState<'half' | 'year'>('half');
  const months = MONTHS.slice(period === 'half' ? 6 : 0);
  const sum = (index: 1 | 2) => months.reduce((total, month) => total + month[index] * 1000, 0);
  const costs = ['People', 'Rent', 'Software', 'Energy', 'Travel'].map(name => ({name, value: -payments.filter(({category, date}) => category === name && date.startsWith('2026-12')).reduce((total, {amount}) => total + amount, 0)}));
  return <div className="flex flex-col gap-3">
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Balance" value={euro(412_880)} detail="3 accounts" valueClassName={AMOUNT} />
      <StatCard label="Money in" value={euro(sum(1))} detail={period === 'year' ? 'This year' : 'Last 6 months'} valueClassName={AMOUNT} />
      <StatCard label="Money out" value={euro(sum(2))} detail={period === 'year' ? 'This year' : 'Last 6 months'} valueClassName={AMOUNT} />
      <StatCard label="Late" value={euro(late.total)} detail={`${late.count} invoices`} valueClassName={late.count ? `${AMOUNT} text-destructive` : AMOUNT} />
    </div>
    <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,5fr)_minmax(0,2fr)]">
      <Card>
        <CardHeader><CardTitle><h2>Money in and out</h2></CardTitle><CardAction><SegmentedControl aria-label="Period" size="sm" value={period} onChange={setPeriod} options={PERIODS} /></CardAction></CardHeader>
        <CardContent><ComboChart title="Money in and out" data={months.map(([label, income, spent]) => ({label, values: {in: income * 1000, out: spent * 1000}}))} series={SERIES} valueFormat={euro} highlight="Dec" /></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle><h2>Costs in December</h2></CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-5">{costs.map(({name, value}) => <Meter key={name} label={name} value={value} max={costs[0]!.value} valueText={euro(value)} size="sm" tooltip={false} showLegend={false} />)}</CardContent>
      </Card>
    </div>
    <Card>
      <CardHeader><CardTitle><h2>Latest payments</h2></CardTitle><CardAction><Button size="sm" variant="outline" onPress={onAll}>All payments</Button></CardAction></CardHeader>
      <DataTable aria-label="Latest payments" data={payments.slice(0, 5)} columns={COLUMNS} columnAlign={{amount: 'end'}} narrowColumns={{amount: 'end'}} hidePagination emptyState={<EmptyState density="compact" icon={Landmark} title="No payments yet" />} onRowAction={payment => onPayment(payment.id)} />
    </Card>
  </div>;
}

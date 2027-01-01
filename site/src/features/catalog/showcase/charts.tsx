'use client';
import {Amount, BarChart, Breakdown, Card, ComboChart, GroupedBarChart, Meter, ProgressRing, StackedBarChart, StatCard, StatGroup} from '@revido/kit';
import type {Showcase} from './index';

const euro = (value: number) => new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR', maximumFractionDigits: 0}).format(value);
const MONTHS = [['Jan', 82, 61], ['Feb', 74, 58], ['Mar', 96, 66], ['Apr', 88, 71], ['May', 109, 69], ['Jun', 121, 78], ['Jul', 104, 83], ['Aug', 117, 76], ['Sep', 138, 84], ['Oct', 146, 88], ['Nov', 133, 91], ['Dec', 158, 94]] as const;
const QUARTER = MONTHS.slice(8);

export const showcase: Showcase = {
  'combo-chart': () => <Card padding="md"><ComboChart title="Money in and out" valueFormat={euro} highlight="Dec"
    data={MONTHS.map(([label, income, spent]) => ({label, values: {in: income * 1000, out: spent * 1000}}))}
    series={[{id: 'in', label: 'Money in', mark: 'bar', tone: 1}, {id: 'out', label: 'Money out', mark: 'line', tone: 3}]} /></Card>,
  'bar-chart': () => <BarChart aria-label="Hikers per day" highlight="Sat" data={[['Mon', 42], ['Tue', 38], ['Wed', 51], ['Thu', 47], ['Fri', 73], ['Sat', 128], ['Sun', 116]].map(([label, value]) => ({label: String(label), value: Number(value)}))} />,
  'grouped-bar-chart': () => <GroupedBarChart aria-label="Money in and out" valueFormat={value => `€${value}k`} data={QUARTER.map(([label, income, spent]) => ({label, values: {in: income, out: spent}}))} series={[{id: 'in', label: 'Money in'}, {id: 'out', label: 'Money out'}]} />,
  'stacked-bar-chart': () => <StackedBarChart aria-label="Visits" highlight="Dec" data={QUARTER.map(([label, income, spent]) => ({label, values: {new: income - spent, back: spent}}))} series={[{id: 'back', label: 'Returning'}, {id: 'new', label: 'New'}]} />,
  // A little tile has room for the first ring only: the second one wraps to a line that is out of sight.
  'progress-ring': () => <div className="flex h-24 flex-wrap justify-center gap-6 overflow-hidden"><ProgressRing value={18} max={25} size="lg" label="Seats" valueText="18 / 25" caption="Seats" /><ProgressRing value={64} shape="arc" size="lg" tone="success" label="Storage" valueText="64%" caption="Storage" /></div>,
  'stat-card': () => <StatCard label="Money in" value="€158,400" detail="+12% on November" />,
  meter: () => <div className="flex flex-col gap-6"><Meter label="Rooms booked" value={78} /><Meter label="Storage" value={42} details="42 of 100 GB" /></div>,
  'stat-group': () => <StatGroup items={[{label: 'Length', value: '14 km'}, {label: 'Climb', value: '820 m'}, {label: 'Time', value: '5 h'}]} />,
  breakdown: () => <Breakdown aria-label="Invoice" density="compact" lines={[
    {id: 'flowers', label: 'Flowers', value: <Amount value={1240} format={{style: 'currency', currency: 'EUR'}} />},
    {id: 'delivery', label: 'Delivery', operator: 'plus', value: <Amount value={45} format={{style: 'currency', currency: 'EUR'}} />},
    {id: 'discount', label: 'Discount', operator: 'minus', value: <Amount value={85} format={{style: 'currency', currency: 'EUR'}} />},
  ]} result={{id: 'total', label: 'Total', value: <Amount value={1200} format={{style: 'currency', currency: 'EUR'}} />}} />,
};

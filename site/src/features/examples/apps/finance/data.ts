import {defineStatuses} from '@revido/kit';

export const euro = (value: number, digits = 0) => new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR', maximumFractionDigits: digits, minimumFractionDigits: digits}).format(value);
export const EUR = {style: 'currency', currency: 'EUR'} as const;
/** Month, money in and money out, in thousands. */
export const MONTHS = [
  ['Jan', 82, 61], ['Feb', 74, 58], ['Mar', 96, 66], ['Apr', 88, 71], ['May', 109, 69], ['Jun', 121, 78],
  ['Jul', 104, 83], ['Aug', 117, 76], ['Sep', 138, 84], ['Oct', 146, 88], ['Nov', 133, 91], ['Dec', 158, 94],
] as const;

export const paymentStatuses = defineStatuses({paid: {label: 'Paid', tone: 'success'}, pending: {label: 'Pending', tone: 'neutral'}, late: {label: 'Late', tone: 'danger'}});
export type PaymentStatus = 'paid' | 'pending' | 'late';
export const ACCOUNTS = ['Operations', 'Sales', 'Savings'] as const;
export const CATEGORIES = ['Customers', 'People', 'Energy', 'Travel', 'Software', 'Rent'] as const;
export interface Payment {id: string; who: string; date: string; account: string; category: string; amount: number; status: PaymentStatus; reference: string}
const pay = (id: number, who: string, date: string, account: string, category: string, amount: number, status: PaymentStatus = 'paid'): Payment => ({id: `P-${id}`, who, date, account, category, amount, status, reference: `TAL-${id * 7}`});
export const PAYMENTS: Payment[] = [
  pay(918, 'Fern Hill Energy', '2026-12-28', 'Operations', 'Energy', -2_148.6),
  pay(917, 'Kestrel Coffee', '2026-12-27', 'Sales', 'Customers', 18_900),
  pay(916, 'Port & Pine Hotel', '2026-12-23', 'Sales', 'Customers', 7_320.5, 'late'),
  pay(915, 'Payroll December', '2026-12-22', 'Operations', 'People', -41_250),
  pay(914, 'Nine Oaks Steel', '2026-12-21', 'Sales', 'Customers', 26_480, 'pending'),
  pay(913, 'Night train Vienna', '2026-12-18', 'Operations', 'Travel', -384.2),
  pay(912, 'Marrow Studio', '2026-12-17', 'Sales', 'Customers', 5_640, 'late'),
  pay(911, 'Cloud servers', '2026-12-15', 'Operations', 'Software', -3_912.75),
  pay(910, 'Kestrel Coffee', '2026-12-12', 'Sales', 'Customers', 12_350),
  pay(909, 'Canal Street 18', '2026-12-01', 'Operations', 'Rent', -8_600),
  pay(908, 'Fjord Ferries', '2026-11-30', 'Sales', 'Customers', 31_200),
  pay(907, 'Design tools', '2026-11-28', 'Operations', 'Software', -612),
  pay(906, 'Interest', '2026-11-27', 'Savings', 'Customers', 418.36),
  pay(905, 'Payroll November', '2026-11-24', 'Operations', 'People', -40_980),
];

export interface Invoice {id: string; client: string; due: string; amount: number; status: PaymentStatus; reminded?: boolean}
export const INVOICES: Invoice[] = [
  {id: '2026-118', client: 'Port & Pine Hotel', due: '2026-12-16', amount: 7_320.5, status: 'late'},
  {id: '2026-117', client: 'Marrow Studio', due: '2026-12-10', amount: 5_640, status: 'late'},
  {id: '2026-121', client: 'Nine Oaks Steel', due: '2027-01-08', amount: 26_480, status: 'pending'},
  {id: '2026-122', client: 'Fjord Ferries', due: '2027-01-15', amount: 14_750, status: 'pending'},
  {id: '2026-116', client: 'Kestrel Coffee', due: '2026-12-27', amount: 18_900, status: 'paid'},
];

export interface PayCard {id: string; name: string; who: string; end: string; limit: number; spent: number; frozen: boolean}
export const CARDS: PayCard[] = [
  {id: 'c1', name: 'Travel', who: 'Ilse Brandt', end: '4410', limit: 3_000, spent: 1_284, frozen: false},
  {id: 'c2', name: 'Software', who: 'Jun Park', end: '7725', limit: 5_000, spent: 4_524, frozen: false},
  {id: 'c3', name: 'Office', who: 'Sami Aalto', end: '0938', limit: 1_500, spent: 212, frozen: true},
];

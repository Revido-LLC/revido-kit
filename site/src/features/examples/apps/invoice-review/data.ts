import {defineStatuses} from '@revido/kit';

export const EUR = {style: 'currency', currency: 'EUR'} as const;
export const invoiceStatuses = defineStatuses({
  draft: {label: 'Draft', tone: 'neutral'}, review: {label: 'In review', tone: 'warning'}, ready: {label: 'Ready to send', tone: 'success'}, sent: {label: 'Sent', tone: 'info'},
});
export type InvoiceStatus = 'draft' | 'review' | 'ready' | 'sent';
export interface Line {id: string; text: string; hours: number; rate: number}
export interface Invoice {id: string; client: string; city: string; reference: string; due: string; status: InvoiceStatus; lines: Line[]; question?: string}
const line = (text: string, hours: number, rate: number): Line => ({id: text, text, hours, rate});
export const INVOICES: Invoice[] = [
  {id: 'INV-1042', client: 'Cedar & Pine', city: 'Ghent', reference: 'PO-125', due: '2027-01-15', status: 'draft', question: 'The client gave us a new purchase number last week. Is PO-125 still right?', lines: [line('Kitchen drawings', 18, 85), line('Visit on site', 6, 95), line('Changes after the visit', 3, 100)]},
  {id: 'INV-1043', client: 'Northline Press', city: 'Aarhus', reference: 'PO-101', due: '2027-01-08', status: 'review', lines: [line('Cover for the spring list', 7, 95), line('Files for the printer', 2.5, 84)]},
  {id: 'INV-1044', client: 'Glasshouse Studio', city: 'Porto', reference: 'Retainer', due: '2027-01-01', status: 'ready', lines: [line('December retainer', 12.5, 100)]},
  {id: 'INV-1045', client: 'Harbor Bakery', city: 'Ostend', reference: '', due: '2027-01-20', status: 'draft', question: 'This client always asks for a reference. It is missing.', lines: [line('Menu and price cards', 9, 80), line('Photos', 4, 110)]},
  {id: 'INV-1046', client: 'Fern Hill Energy', city: 'Lund', reference: 'PO-778', due: '2027-01-12', status: 'review', lines: [line('Yearly report, layout', 26, 92), line('Charts', 11, 92)]},
  {id: 'INV-1047', client: 'Moss & Ember', city: 'Graz', reference: 'PO-031', due: '2027-01-18', status: 'review', question: 'The travel costs are higher than in the quote.', lines: [line('Shop sign', 16, 88), line('Travel', 5, 60)]},
  {id: 'INV-1048', client: 'Atlas Bikes', city: 'Utrecht', reference: 'PO-552', due: '2027-01-22', status: 'ready', lines: [line('Icons for the app', 14, 96)]},
  {id: 'INV-1049', client: 'Kestrel Coffee', city: 'Dublin', reference: 'Winter 26', due: '2027-01-25', status: 'draft', lines: [line('Labels for three blends', 12, 84), line('Proof from the printer', 1.5, 84)]},
  {id: 'INV-1040', client: 'Willow Clinic', city: 'Leiden', reference: 'PO-019', due: '2026-12-22', status: 'sent', lines: [line('Signs for the waiting room', 8, 86)]},
  {id: 'INV-1041', client: 'Fjord Ferries', city: 'Bergen', reference: 'PO-240', due: '2026-12-28', status: 'sent', lines: [line('Signs on deck 2', 14, 90)]},
];
export const TAX = 0.21;
export const netOf = (lines: readonly Line[]) => lines.reduce((sum, {hours, rate}) => sum + hours * rate, 0);
export const grossOf = (lines: readonly Line[]) => netOf(lines) * (1 + TAX);

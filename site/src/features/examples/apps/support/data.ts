import {defineStatuses} from '@revido/kit';

export const ZONE = 'Europe/Amsterdam';
export const NOW = new Date('2026-10-14T10:45:00+02:00');
export const orderStatuses = defineStatuses({
  paid: {label: 'Paid', tone: 'neutral'}, packing: {label: 'Packing', tone: 'info'}, sent: {label: 'On its way', tone: 'warning'}, delivered: {label: 'Delivered', tone: 'success'}, refunded: {label: 'Paid back', tone: 'danger'},
});
export type OrderStatus = 'paid' | 'packing' | 'sent' | 'delivered' | 'refunded';
export interface Order {id: string; customer: string; items: {name: string; count: number; price: number}[]; address: string; date: string; status: OrderStatus}
export const totalOf = (order: Order) => order.items.reduce((sum, item) => sum + item.count * item.price, 0);
export const ORDERS: Order[] = [
  {id: '20418', customer: 'Maya Fontaine', items: [{name: 'Pink peonies', count: 2, price: 34.5}, {name: 'Card, handwritten', count: 1, price: 3}], address: 'Quai du Port 4, Lyon', date: '2026-10-14', status: 'packing'},
  {id: '20411', customer: 'Jonas Berg', items: [{name: 'Autumn bouquet', count: 1, price: 42}, {name: 'Vase, sea green', count: 1, price: 28}], address: 'Torggata 9, Bergen', date: '2026-10-12', status: 'delivered'},
  {id: '20409', customer: 'Aiko Tan', items: [{name: 'Workshop place', count: 2, price: 55}], address: 'In the studio', date: '2026-10-11', status: 'paid'},
  {id: '20402', customer: 'Theo Marsh', items: [{name: 'Roses, white', count: 40, price: 38}, {name: 'Roses, blush', count: 24, price: 40}], address: 'Mill Lane 2, Bath', date: '2026-10-09', status: 'paid'},
  {id: '20396', customer: 'Lucía Romero', items: [{name: 'Dried flowers', count: 3, price: 19}], address: 'Calle Sol 21, Seville', date: '2026-10-08', status: 'sent'},
  {id: '20388', customer: 'Maya Fontaine', items: [{name: 'Olive tree, small', count: 1, price: 64}], address: 'Quai du Port 4, Lyon', date: '2026-10-02', status: 'delivered'},
];

export interface Message {id: string; out?: boolean; time: string; text: string}
export interface Talk {id: string; name: string; time: string; messages: Message[]; draft: string; order: string; since: string; orders: number; spent: string; unread?: boolean; label?: string; closed?: boolean}
export const TALKS: Talk[] = [
  {id: 'maya', name: 'Maya Fontaine', time: '10:42', order: '20418', orders: 7, spent: '€412', since: '2024', unread: true, label: 'Delivery',
    draft: 'Of course. I changed it to Rue des Lilas 12. Your peonies arrive tomorrow between 09:00 and 11:00.',
    messages: [{id: 'm1', time: '10:38', text: 'Hi, I ordered the peonies for my mother this morning.'}, {id: 'm2', out: true, time: '10:40', text: 'Hi Maya, what a lovely choice. How can I help?'}, {id: 'm3', time: '10:42', text: 'She is at my sister’s place this week. Can I still change the address? It’s Rue des Lilas 12.'}]},
  {id: 'jonas', name: 'Jonas Berg', time: '10:15', order: '20411', orders: 2, spent: '€138', since: '2026', unread: true, label: 'Damaged',
    draft: 'I’m sorry about that, Jonas. A new vase leaves our studio today. You can keep the other one.',
    messages: [{id: 'j1', time: '10:12', text: 'Good morning. The flowers are beautiful, thank you.'}, {id: 'j2', time: '10:15', text: 'But the vase arrived with a crack near the bottom.'}]},
  {id: 'aiko', name: 'Aiko Tan', time: '09:50', order: '20409', orders: 12, spent: '€1,036', since: '2023', draft: '',
    messages: [{id: 'a1', time: '09:41', text: 'Is the workshop on Saturday still on?'}, {id: 'a2', out: true, time: '09:50', text: 'Yes, it starts at 14:00. Bring an apron if you have one. See you on Saturday.'}]},
  {id: 'theo', name: 'Theo Marsh', time: '09:02', order: '20402', orders: 1, spent: '€2,480', since: '2026', label: 'Wedding',
    draft: 'Here is the offer for 40 tables, with two kinds of roses. Shall we call on Thursday?',
    messages: [{id: 't1', time: '09:02', text: 'We’re getting married in June and need flowers for 40 tables. What would you suggest?'}]},
  {id: 'lucia', name: 'Lucía Romero', time: '08:30', order: '20396', orders: 4, spent: '€207', since: '2025', draft: '',
    messages: [{id: 'l1', time: '08:21', text: 'When do my dried flowers arrive?'}, {id: 'l2', out: true, time: '08:30', text: 'Tomorrow, before noon. You get a message when they are close.'}]},
];
/** Answers people send often. */
export const SAVED = ['Thank you for your message. I will look into it right away.', 'Your order leaves our studio today.', 'We are open from Tuesday to Saturday, 09:00 to 18:00.'];

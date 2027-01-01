'use client';

import {useState} from 'react';
import {
  AlertDialog, Amount, Breakdown, Button, DataTable, DateText, DialogTrigger, EmptyState, PageBar, PageContent, SearchField, Select, Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter,
  SheetHeader, SheetTitle, SidebarTrigger, Status, TextField, createDataTableColumnHelper,
} from '@revido/kit';
import {SearchX} from 'lucide-react';
import {orderStatuses, totalOf, type Order, type OrderStatus} from './data';

const EUR = {style: 'currency', currency: 'EUR'} as const;
const column = createDataTableColumnHelper<Order>();
const COLUMNS = column.columns([
  column.accessor('id', {header: 'Order', enableSorting: true}),
  column.accessor('customer', {header: 'Customer', enableSorting: true}),
  column.accessor('date', {header: 'Date', cell: ({getValue}) => <DateText value={getValue()} format="date" />}),
  column.accessor('status', {header: 'Status', cell: ({getValue}) => <Status of={orderStatuses} value={getValue()} variant="badge" size="sm" />}),
  column.accessor(totalOf, {id: 'total', header: 'Total', enableSorting: true, cell: ({getValue}) => <Amount value={getValue()} format={EUR} />}),
]);

export function Orders({orders, onOpen}: {orders: readonly Order[]; onOpen: (id: string) => void}) {
  const [query, setQuery] = useState('');
  const shown = orders.filter(order => `${order.id} ${order.customer}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <PageBar crumbs={[{label: 'Orders'}]} titleSize="large" leading={<SidebarTrigger />} />
    <PageContent><div className="flex flex-col gap-4">
      <SearchField className="w-full max-w-(--size-step-80)" aria-label="Search orders" placeholder="Number or customer" value={query} onChange={setQuery} />
      <DataTable aria-label="Orders" data={shown} columns={COLUMNS} columnAlign={{total: 'end'}} narrowColumns={{customer: 'title', total: 'end'}} hidePagination onRowAction={order => onOpen(order.id)}
        emptyState={<EmptyState headingLevel={2} density="compact" icon={SearchX} title="No order found" />} />
    </div></PageContent>
  </>;
}

export function OrderSheet({order, onChange, onClose}: {order: Order; onChange: (change: Partial<Order>) => void; onClose: () => void}) {
  const [address, setAddress] = useState(order.address);
  const moving = order.status === 'paid' || order.status === 'packing';
  return <Sheet isOpen onOpenChange={open => {if (!open) onClose();}}>
    <form className="contents" onSubmit={event => {event.preventDefault(); const status = new FormData(event.currentTarget).get('status') as OrderStatus; onChange({address: address.trim(), status}); onClose();}}>
      <SheetHeader><SheetTitle>Order {order.id}</SheetTitle><SheetDescription>{order.customer}</SheetDescription></SheetHeader>
      <SheetBody><div className="flex flex-col gap-6">
        <Breakdown aria-label="What was ordered" lines={order.items.map(item => ({id: item.name, label: `${item.count} ${item.name}`, value: <Amount value={item.count * item.price} format={EUR} />}))} result={{id: 'total', label: 'Total', value: <Amount value={totalOf(order)} format={EUR} />}} />
        <TextField label="Address" value={address} onChange={setAddress} isRequired isReadOnly={!moving} description={moving ? 'Can change until the order leaves.' : 'This order has already left.'} errorMessage="Where should the order go?" />
        <Select name="status" label="Status" items={orderStatuses.values.map(id => ({id, label: orderStatuses.label(id)}))} defaultSelectedKey={order.status} />
      </div></SheetBody>
      <SheetFooter>
        {order.status !== 'refunded' && <DialogTrigger><Button variant="danger">Pay back</Button><AlertDialog danger title={`Pay back order ${order.id}?`} description="The customer gets the whole amount. You cannot undo this." confirmLabel="Pay back" onConfirm={() => {onChange({status: 'refunded'}); onClose();}} /></DialogTrigger>}
        <SheetClose>Cancel</SheetClose><Button type="submit">Save order</Button>
      </SheetFooter>
    </form>
  </Sheet>;
}

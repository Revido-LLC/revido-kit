"use client";

import { useState, type FormEvent } from "react";
import { Button, DataTable, defineStatuses, EmptyState, SectionHeading, Status, TextField } from "@revido/kit";

const statuses = defineStatuses({
  new: { label: "New", tone: "info" },
  packed: { label: "Packed", tone: "warning" },
  delivered: { label: "Delivered", tone: "success" },
});

const firstOrders = [
  { id: "PS-104", customer: "Nora Lind", flowers: "Winter white", status: "new" },
  { id: "PS-103", customer: "Ben Achterberg", flowers: "Two dozen tulips", status: "packed" },
  { id: "PS-102", customer: "Priya Nair", flowers: "Table wreath", status: "packed" },
  { id: "PS-101", customer: "Tomas Reyes", flowers: "Dried bouquet", status: "delivered" },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState(firstOrders);
  const [customer, setCustomer] = useState("");

  function addOrder(event: FormEvent) {
    event.preventDefault();
    if (!customer.trim()) return;
    const id = `PS-${101 + orders.length}`;
    setOrders([{ id, customer: customer.trim(), flowers: "Not chosen yet", status: "new" }, ...orders]);
    setCustomer("");
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <SectionHeading level={3} size="lg" title="Orders" count={orders.length} />
      <form onSubmit={addOrder} className="flex items-end gap-2">
        <TextField className="flex-1" label="Customer" value={customer} onChange={setCustomer} />
        <Button type="submit">Add order</Button>
      </form>
      <DataTable
        aria-label="Orders"
        data={orders}
        columns={[
          { accessorKey: "customer", header: "Customer", enableSorting: true },
          { accessorKey: "flowers", header: "Flowers" },
          { accessorKey: "id", header: "Order" },
          {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => <Status of={statuses} value={row.original.status} />,
          },
        ]}
        emptyState={<EmptyState icon="inbox" title="No orders yet" description="Add the first one above." />}
      />
    </div>
  );
}

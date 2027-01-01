"use client";

import { defineExamples } from "../../lib/examples";
import { Amount } from "../amount/amount";
import { Breakdown } from "./breakdown";

const usd = { style: "currency", currency: "USD" } as const;

/** Live examples and documentation metadata for Breakdown. */
export const { meta, examples } = defineExamples({
  component: "Breakdown",
  samples: {
    Breakdown: `<Breakdown
  aria-label="Order total"
  lines={[
    { id: "price", label: "Price", value: "€ 100.00" },
    { id: "vat", label: "VAT", value: "€ 21.00", operator: "plus" },
  ]}
  result={{ id: "total", label: "Total", value: "€ 121.00" }}
/>`,
  },
  keyboard: ["The calculation is read in document order and adds no focus stop; embedded controls retain their own keyboard behavior."],
  category: "data-display",
  status: "beta",
  description: "How a number is produced: labelled lines with + − × ÷ operators, optional source details and a result under a rule.",
  whenToUse: ["Totals that people must be able to check: invoices, proposals, statements.", "Explaining a computed figure step by step."],
  whenNotToUse: ["Many comparable rows — use DataTable with a footer.", "Record properties — use PropertyGrid.", "Unrelated headline metrics — use StatGroup."],
  tokens: ["foreground", "foreground-secondary", "foreground-tertiary", "border", "border-subtle"],
  related: ["Amount", "DataTable", "PropertyGrid", "StatGroup"],
  preview: () => <Breakdown aria-label="Order total" lines={[
    { id: "sub", label: "Subtotal", value: <Amount value={120} format={usd} /> },
    { id: "disc", label: "Discount", operator: "minus", value: <Amount value={20} format={usd} /> },
  ]} result={{ id: "total", label: "Total", value: <Amount value={100} format={usd} /> }} />,
}, [
  {
    name: "Operators and result",
    description: "Shows operators and result with Breakdown. Use it for totals that people must be able to check: invoices, proposals, statements.",
    render: () => <Breakdown aria-label="Monthly calculation" lines={[
      { id: "done", label: "Delivered", value: <Amount value={92} unit="pts" /> },
      { id: "goal", label: "Monthly goal", operator: "minus", value: <Amount value={110} unit="pts" />, detail: "22 working days × 5" },
      { id: "carry", label: "Carried balance", operator: "plus", value: <Amount value={30} unit="pts" /> },
    ]} result={{ id: "balance", label: "Balance", value: <Amount value={12} unit="pts" signDisplay="exceptZero" tone="sign" /> }} />,
    code: `<Breakdown aria-label="Calculation" lines={[{ id: "a", label: "Delivered", value: <Amount value={92} /> }, { id: "b", label: "Goal", operator: "minus", value: <Amount value={110} /> }]} result={{ id: "r", label: "Balance", value: <Amount value={-18} signDisplay="exceptZero" tone="sign" /> }} />`,
  },
  {
    name: "Multiplication chain with subtotals",
    description: "Shows multiplication chain with subtotals with Breakdown. Use it for totals that people must be able to check: invoices, proposals, statements.",
    render: () => <Breakdown aria-label="Payment" subtotalAfter={["rate"]} lines={[
      { id: "qty", label: "Payable quantity", value: <Amount value={40} /> },
      { id: "rate", label: "Rate", operator: "times", value: <Amount value={10.5} format={usd} /> },
      { id: "factor", label: "Funding", operator: "times", value: <Amount value={0.82} format={{ style: "percent" }} />, detail: "Year-to-date pool ÷ total target" },
      { id: "paid", label: "Already paid", operator: "minus", value: <Amount value={120} format={usd} /> },
    ]} result={{ id: "pay", label: "Payment", value: <Amount value={224.4} format={usd} /> }} />,
    code: `<Breakdown aria-label="Payment" subtotalAfter={["rate"]} lines={lines} result={result} />`,
  },
  {
    name: "Nested and muted lines",
    description: "Shows nested and muted lines with Breakdown. Use it for totals that people must be able to check: invoices, proposals, statements.",
    render: () => <Breakdown aria-label="Working days" lines={[
      { id: "days", label: "Working days", value: <Amount value={22} /> },
      { id: "off", label: "Days off", operator: "minus", level: 1, value: <Amount value={2} />, detail: "Public holiday and one leave day" },
      { id: "goal", label: "Goal per day", operator: "times", value: <Amount value={5} unit="pts" /> },
      { id: "room", label: "Cap room", muted: true, value: <Amount value={60} unit="pts" />, detail: "Context only; does not change the result" },
    ]} result={{ id: "total", label: "Monthly goal", value: <Amount value={100} unit="pts" /> }} />,
    code: `<Breakdown aria-label="Working days" lines={[{ id: "off", label: "Days off", operator: "minus", level: 1, value: <Amount value={2} /> }, { id: "room", label: "Cap room", muted: true, value: <Amount value={60} unit="pts" /> }]} />`,
  },
  {
    name: "Compact",
    description: "Shows compact with Breakdown. Use it for totals that people must be able to check: invoices, proposals, statements.",
    render: () => <div className="w-(--size-step-64)"><Breakdown aria-label="Order total" density="compact" lines={[
      { id: "sub", label: "Subtotal", value: <Amount value={120} format={usd} /> },
      { id: "disc", label: "Discount", operator: "minus", value: <Amount value={20} format={usd} /> },
    ]} result={{ id: "total", label: "Total", value: <Amount value={100} format={usd} /> }} /></div>,
    code: `<Breakdown aria-label="Order total" density="compact" lines={lines} result={result} />`,
  },
]);

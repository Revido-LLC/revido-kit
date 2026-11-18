"use client";

import { defineExamples } from "../../lib/examples";
import { DataTable, createDataTableColumnHelper } from "../data-table/data-table";
import { StatCard } from "../stat-card/stat-card";
import { Amount } from "./amount";

interface ExampleRow {
  id: string;
  label: string;
  value: number;
}

const helper = createDataTableColumnHelper<ExampleRow>();
const columns = helper.columns([
  helper.accessor("label", { header: "Item" }),
  helper.accessor("value", { header: "Amount", cell: ({ getValue }) => <Amount value={getValue()} format={{ style: "currency", currency: "USD" }} /> }),
]);
const rows: ExampleRow[] = [{ id: "one", label: "Payment", value: 125.5 }];

/** Live examples and documentation metadata for Amount. */
export const { meta, examples } = defineExamples({
  component: "Amount",
  keyboard: ["The formatted amount has no focus stop or keyboard action; screen readers read it in document order."],
  category: "data-display",
  status: "beta",
  description: "A formatted number with tabular numerals, a typographic minus, optional sign and sign-driven tone — money, counts, percents or custom units in the Kit locale.",
  whenToUse: ["Money and quantities in tables, stats, timelines and summaries.", "Signed changes: pass signDisplay=\"exceptZero\" and tone=\"sign\"."],
  whenNotToUse: ["Editing a number — use NumberField.", "A rail property pill — use PropertyValue.", "Status words — use Badge or InlineStatus."],
  tokens: ["foreground", "foreground-secondary", "foreground-tertiary", "primary-text", "success", "warning", "destructive"],
  related: ["StatCard", "StatGroup", "Breakdown", "NumberField", "Timeline"],
  preview: () => <span className="text-xl font-semibold"><Amount value={1234.5} format={{ style: "currency", currency: "USD" }} /></span>,
  controls: {
    value: { type: "number", default: -1.5, step: 0.5 },
    signDisplay: { type: "select", options: ["auto", "exceptZero", "always", "never"], default: "exceptZero" },
    tone: { type: "select", options: ["default", "secondary", "primary", "success", "warning", "danger", "sign"], default: "sign" },
  },
  playground: ({ value, signDisplay, tone }) => <Amount value={value} signDisplay={signDisplay as "auto"} tone={tone as "sign"} unit="pts" />,
}, [
  {
    name: "Signs and tones",
    description: "Shows signs and tones with Amount. Use it for money and quantities in tables, stats, timelines and summaries.",
    render: () => <div className="flex gap-4 text-body"><Amount value={6} signDisplay="exceptZero" tone="sign" /><Amount value={-1.5} signDisplay="exceptZero" tone="sign" /><Amount value={0} signDisplay="exceptZero" tone="sign" /><Amount value={-5} /></div>,
    code: `<Amount value={-1.5} signDisplay="exceptZero" tone="sign" />`,
  },
  {
    name: "Money, percent and units",
    description: "Shows money, percent and units with Amount. Use it for money and quantities in tables, stats, timelines and summaries.",
    render: () => <div className="flex flex-col gap-1 text-body"><Amount value={48250} minorUnits format={{ style: "currency", currency: "USD" }} /><Amount value={0.82} format={{ style: "percent" }} /><Amount value={92} unit="pts" /><Amount value={1234.5} locale="nl-NL" format={{ style: "currency", currency: "EUR" }} /></div>,
    code: `<Amount value={48250} minorUnits format={{ style: "currency", currency: "USD" }} />  // $482.50`,
  },
  {
    name: "In a stat and a table cell",
    description: "Shows in a stat and a table cell with Amount. Use it for money and quantities in tables, stats, timelines and summaries.",
    render: () => <div className="grid gap-3"><StatCard label="Balance" value={<Amount value={1234.5} format={{ style: "currency", currency: "USD" }} />} /><DataTable data={rows} columns={columns} columnAlign={{ value: "end" }} aria-label="Payments" /></div>,
    code: `<StatCard label="Balance" value={<Amount value={1234.5} format={{ style: "currency", currency: "USD" }} />} />
<DataTable aria-label="Payments" data={rows} columns={columns} columnAlign={{ value: "end" }} />`,
  },
  {
    name: "Missing value",
    description: "Shows missing value with Amount. Use it for money and quantities in tables, stats, timelines and summaries.",
    render: () => <Amount value={null} />,
    code: `<Amount value={null} />`,
  },
]);

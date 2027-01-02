import { useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { ComboBox, DataTable, DatePicker, DateRangePicker, Input, KitProvider, KitViewportScope, MultiComboBox, NumberField, PhoneField, ResponsivePanel, Select, StackedBarChart, Status, TextField, TimeField, createDataTableColumnHelper, defineStatuses, fieldControlVariants, fieldInputClassName } from "../../src";
import { useIsAtLeast } from "../../src/lib/viewport-scope";
import { showPart } from "./show-part";
import "./style.css";

/** Sizes that only a browser can measure: `?case=bars`, with `&dir=rtl`. */
const query = new URLSearchParams(location.search);
document.documentElement.dir = query.get("dir") === "rtl" ? "rtl" : "ltr";

const items = [{ id: "one", label: "One" }];
const parts = ["a", "b", "c", "d", "e"].map((id) => ({ id, label: id }));
const bar = (label: string, ...values: number[]) => ({ label, values: Object.fromEntries(values.map((value, index) => [parts[index]!.id, value])) });
/** One bar over the whole axis, with one large part and four of 1%; and one that is small as a whole. */
const bars = [bar("Full", 96, 1, 1, 1, 1), bar("Small", 1, 1, 1, 1, 1)];
const invoice = defineStatuses({ draft: { label: "Draft" } });

interface Work { id: string; title: string; kind: string }
const work = createDataTableColumnHelper<Work>();
const rows = Array.from({ length: Number(query.get("rows") ?? 200) }, (_, index) => ({ id: String(index), title: `Row ${index}`, kind: "Bug" }));
/** Two of the values show nothing, as a cell whose component has nothing to say. */
const columns = work.columns([
  work.accessor("title", { header: "Title" }), work.accessor("kind", { header: "Type" }),
  work.display({ id: "labels", header: "Labels", cell: () => <span><i /></span> }),
  work.display({ id: "flags", header: "Flags", cell: () => <span><i /></span> }),
]);

function Rows() {
  const [count, setCount] = useState(0);
  Object.assign(window, { update: () => flushSync(() => setCount((before) => before + 1)) });
  return <div data-count={count}><DataTable aria-label="Work" data={rows} columns={columns} /></div>;
}

function Wide() {
  return <output>{useIsAtLeast(48) ? "wide" : "narrow"}</output>;
}

const required = { isRequired: true, hideRequiredMark: query.has("unmarked") };
const CASES: Record<string, () => ReactNode> = {
  bars: () => <><section data-testid="lying" style={{ width: 400 }}><StackedBarChart orientation="horizontal" title="Lying" series={parts} data={bars} /></section>
    <section data-testid="upright" style={{ width: 400 }}><StackedBarChart title="Upright" series={parts} data={bars} /></section></>,
  rows: () => <Rows />,
  marks: () => <form className="flex flex-col gap-4">
    <TextField label="Text" {...required} /><NumberField label="Number" {...required} /><PhoneField label="Phone" {...required} />
    <Select label="Select" items={items} {...required} /><ComboBox label="Combo" items={items} {...required} /><MultiComboBox label="Multi" items={items} {...required} />
    <DatePicker label="Date" {...required} /><DateRangePicker label="Range" {...required} /><TimeField label="Time" {...required} />
  </form>,
  fields: () => <div className="flex flex-col gap-4">
    <TextField label="At the start" className="items-start" /><PhoneField label="Phone" />
    <div className="flex flex-col items-start" data-testid="bare"><Input aria-label="Bare" hasTouchArea /></div>
    <div className={fieldControlVariants()} data-testid="own"><input aria-label="Own" className={fieldInputClassName} /></div>
  </div>,
  status: () => <><div><Status of={invoice} value="draft" variant="label" /></div><div><Status of={invoice} value="draft" variant="label" size="md" /></div></>,
  width: () => <><Wide /><div data-testid="class" className="hidden at-md:block">wide</div><div data-testid="window-class" className="hidden md:block">wide</div><ResponsivePanel label="Panel" modalBelow="md">Panel</ResponsivePanel>
    <KitViewportScope><Wide /><div data-testid="scope-class" className="hidden at-md:block">wide</div></KitViewportScope></>,
};

createRoot(document.getElementById("root")!).render(<KitProvider locale="en"><main className="flex min-h-screen flex-col gap-6 bg-background p-4 text-foreground">{showPart(CASES, query.get("case"))}</main></KitProvider>);

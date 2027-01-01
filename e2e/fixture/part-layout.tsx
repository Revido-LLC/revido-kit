import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Avatar, AvatarGroup, Badge, BarChart, Breadcrumbs, Button, Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle, Chip, ComboChart, DataGrid, DataTable, EditableTitle, KanbanBoard, KanbanCard, KanbanCardTitle, KanbanColumn, KitProvider, KitThemeScope, ListRow, ListView, PageBar, PageContent, PageProvider, PropertyField, PropertyGrid, PropertyNumber, StackedBarChart } from "../../src";
import { createKitThemeSnapshot, createTheme } from "../../src/tokens";
import "./style.css";

/** Parts whose place only a browser can measure: `?case=breadcrumbs`, with `&theme=dark` and `&dir=rtl`. */
const query = new URLSearchParams(location.search);
const dir = query.get("dir") === "rtl" ? "rtl" : "ltr";
const mode = query.get("theme") === "dark" ? "dark" : "light";
document.documentElement.classList.toggle("dark", mode === "dark");
document.documentElement.dir = dir;

const narrow = (width: number, children: ReactNode) => <div key={width} style={{ width }} data-width={width}>{children}</div>;
const lime = createKitThemeSnapshot(createTheme({ name: "lime", colors: { brand: "#A3E635" } }), mode);

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, index) => ({ label, values: { revenue: 24_000 + index * 2_000, net: 20_000 - index * 3_000, target: 12_000 + index * 2_000 } }));
const series = [{ id: "revenue", label: "Revenue" }, { id: "net", label: "Net", mark: "line" }, { id: "target", label: "Target", mark: "line", dashed: true }] as const;
const combo = <ComboChart data={months} series={series} title="Revenue" />;

const quarters = ["Q1", "Q2", "Q3", "Q4"].map((label, index) => ({ label, values: { profit: 400_000 + index * 200_000, costs: 600_000 + index * 200_000 } }));
const parts = [{ id: "profit", label: "Profit" }, { id: "costs", label: "Costs" }];
const euro = (value: number) => `€ ${value.toLocaleString("en")}`;

const crumbs = (count: number) => ["Clients", "Acme", "Projects", "Website", "Pages", "Home"].slice(0, count).map((label, index) => ({ label, ...(index < count - 1 ? { href: `#${label}` } : {}) }));

const invoices = [
  { id: "1", number: "INV-104", client: "Acme", note: "", due: "12 Oct", total: "€ 1,200", body: "First line of the note\nSecond line\nThird line" },
  { id: "2", number: "INV-105", client: "Harbor Studio", note: "Paid twice", due: "", total: "€ 480", body: "One line" },
  { id: "3", number: "INV-106", client: "", note: "", due: "", total: "€ 95", body: "One line" },
];
const actions = <span className="inline-flex gap-1"><Button size="xs" variant="outline">Send</Button><Button size="xs" variant="outline">Download</Button></span>;
type Invoice = (typeof invoices)[number];
const text = (key: keyof Invoice, header: string) => ({ accessorKey: key, header, cell: ({ row }: { row: { original: Invoice } }) => <span>{row.original[key]}</span> });

const CASES: Record<string, ReactNode> = {
  combo: <><section data-theme-name="default">{combo}</section><KitThemeScope theme={lime}><section data-theme-name="lime" className="bg-background p-4">{combo}</section></KitThemeScope></>,
  stacked: <>{[260, 320, 480].map((width) => narrow(width, <div className="flex flex-col gap-6">
    <Card padding="md"><StackedBarChart data={quarters} series={parts} valueFormat={euro} title="Upright" /></Card>
    <Card padding="md"><StackedBarChart orientation="horizontal" data={quarters} series={parts} valueFormat={euro} title="Lying" /></Card>
    <Card padding="md"><BarChart data={quarters.map(({ label, values }) => ({ label, value: values.profit }))} valueFormat={euro} title="Single" /></Card>
    <Card padding="md"><BarChart orientation="horizontal" data={quarters.map(({ label, values }) => ({ label, value: values.profit }))} valueFormat={euro} title="Single lying" /></Card>
  </div>))}</>,
  properties: <>{[220, 256, 320, 480, 640].map((width) => narrow(width, <div className="flex flex-col gap-6 border border-border">{(["row", "stacked"] as const).map((layout) => <PropertyGrid key={layout} columns={2}>
    <PropertyField label="Estimate" layout={layout}><PropertyNumber label="Estimate" value={3.5} onChange={() => {}} suffix="SP" /></PropertyField>
    <PropertyField label="Actual" layout={layout}><PropertyNumber label="Actual" value={2.5} onChange={() => {}} suffix="SP" /></PropertyField>
    <PropertyField label="Billing" layout={layout} span={2}><span>Billable to the client</span></PropertyField>
  </PropertyGrid>)}</div>))}</>,
  leading: <ListView aria-label="People" className="max-w-sm" selectionMode="none">
    <ListRow id="option" title="Ada Lovelace" leading={{ kind: "avatar", name: "Ada Lovelace" }} />
    {(["xs", "sm", "md", "lg"] as const).map((size) => <ListRow key={size} id={size} title="Ada Lovelace" subtitle={size === "lg" ? "Engineer" : undefined} leading={size === "md" ? <Avatar name="Ada Lovelace" size="md" /> : { kind: "icon", icon: <Avatar name="Ada Lovelace" size={size} /> }} />)}
  </ListView>,
  avatars: <>{(["person", "company"] as const).map((shape) => (["xs", "sm", "md", "lg", "xl"] as const).map((size) => <AvatarGroup key={shape + size} data-group={`${shape}-${size}`} shape={shape} size={size} max={4}>{["Wim", "Mona", "Ada", "Otto", "Gus", "Hal"].map((name) => <Avatar key={name} name={name} />)}</AvatarGroup>))}</>,
  lane: <div data-testid="stripes" className="h-(--size-step-64) bg-destructive"><KanbanBoard aria-label="Board" fill={false} className="h-full"><KanbanColumn name="Todo" count={1}><KanbanCard><KanbanCardTitle>Client portal</KanbanCardTitle></KanbanCard></KanbanColumn></KanbanBoard></div>,
  table: <>{[360, 900].map((width) => narrow(width, <div className="flex flex-col gap-6">
    <DataTable aria-label={`Invoices ${width}`} data={invoices} selectable columns={[text("number", "Number"), text("client", "Client"), text("note", "Note"), text("due", "Due"), text("total", "Total"), { id: "actions", header: "Actions", cell: () => actions }]} narrowColumns={{ total: "end" }} />
    <DataTable aria-label={`Icon ${width}`} data={invoices} columns={[text("number", "Number"), text("client", "Client"), text("total", "Total"), { id: "actions", header: "", cell: () => <Button size="icon-sm" variant="ghost" aria-label="More">⋯</Button> }]} />
    <DataTable aria-label={`First ${width}`} data={invoices} columns={[{ id: "actions", header: "Actions", cell: () => <Button size="icon-sm" variant="ghost" aria-label="More">⋯</Button> }, text("number", "Number"), text("client", "Client"), text("total", "Total")]} />
  </div>))}</>,
  top: <>{(["middle", "top"] as const).map((verticalAlign) => <DataTable key={verticalAlign} aria-label={verticalAlign} data={invoices} selectable verticalAlign={verticalAlign} columns={[text("number", "Number"), { accessorKey: "body", header: "Note", cell: ({ row }) => <span className="whitespace-pre-line">{row.original.body}</span> }, { id: "state", header: "State", cell: () => <Badge tone="success">Paid</Badge> }, { id: "actions", header: "", cell: () => <Button size="icon-sm" variant="ghost" aria-label="More">⋯</Button> }]} />)}</>,
  dots: <div style={{ width: 360 }}><DataTable aria-label="Dots" data={invoices.slice(0, 1)} columns={[text("number", "Number"), { id: "color", header: "Color", cell: () => <span data-color className="inline-block size-(--size-step-2) rounded-full bg-primary" /> }, { id: "nothing", header: "Nothing", cell: () => <span><i /></span> }, text("client", "Client")]} /></div>,
  grid: <>{[false, true].map((selectable) => <DataGrid key={String(selectable)} aria-label={selectable ? "With checkboxes" : "Plain"} data={invoices} selectable={selectable} showColumnControls={false} height={200} onCellCommit={async () => {}} columns={[{ id: "number", header: "Number", kind: "text", getValue: (row) => row.number }, { id: "client", header: "Client", kind: "text", getValue: (row) => row.client }]} />)}</>,
  title: <>{(["text-start", "text-center", "text-end"] as const).map((align) => (["clickToEdit", "input"] as const).map((way) => <div key={align + way} data-align={`${align}-${way}`} className={align}><EditableTitle mode={way} value="Website" onChange={() => {}} className="w-full" /></div>))}</>,
  breadcrumbs: <>
    {(["default", "medium", "large"] as const).map((size) => <section key={size} data-size-case={size}><Breadcrumbs size={size} items={crumbs(3)} /><Breadcrumbs size={size} items={crumbs(6)} endsAtCurrent={false} /><p data-text>Text of the page</p></section>)}
    <PageProvider><PageBar crumbs={crumbs(3)} /><PageContent><p data-page-text>Text of the page</p></PageContent></PageProvider>
  </>,
  cardaction: <>{(["default", "large"] as const).flatMap((size) => [true, false].flatMap((described) => ([["button", <Button size="sm">Open</Button>], ["both", <><Badge tone="success">On time</Badge><Button size="sm">Open</Button></>], ["icon", <Button size="icon-sm" variant="ghost" aria-label="More">⋯</Button>], ["badge", <Badge tone="success">On time</Badge>], ["none", null]] as const).map(([name, action]) => <Card key={size + described + name} data-card={`${name}-${size}-${described ? "described" : "title"}`}>
    <CardHeader><CardTitle size={size}>Shipments</CardTitle>{described ? <CardDescription>Everything on its way this week.</CardDescription> : null}{action ? <CardAction>{action}</CardAction> : null}</CardHeader><CardContent>Body</CardContent>
  </Card>)))}</>,
  chips: <div className="flex gap-2"><Chip leading={<Avatar name="Ada Lovelace" size="sm" />}>Ada Lovelace</Chip><Chip leading={{ kind: "avatar", name: "Ada Lovelace" }}>Ada Lovelace</Chip><Chip leading={{ kind: "priority", level: "high" }}>High</Chip></div>,
};

createRoot(document.getElementById("root")!).render(
  <KitProvider locale={dir === "rtl" ? "ar" : "en"}>
    <main className="flex min-h-screen flex-col gap-6 bg-background p-4 text-foreground">{CASES[query.get("case") ?? ""]}</main>
  </KitProvider>,
);

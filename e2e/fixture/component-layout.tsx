import { Component, useState, type CSSProperties, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { AuthLayout, Badge, Button, Calendar, Card, CardAction, CardDescription, CardHeader, CardTitle, Checkbox, CheckboxGroup, CollapsibleCard, ComboChart, CommandDialog, CommandInput, CommandItem, CommandList, DataTable, defineStatuses, DialogTrigger, KanbanBoard, KanbanCard, KanbanCardTitle, KanbanColumn, KanbanEmptyState, KitProvider, Menu, MenuItem, MenuTrigger, PageBar, PageHeader, PageProvider, Popover, Radio, RadioGroup, RecordDrawer, ResizableGroup, ResizableHandle, ResizablePanel, SetupChecklist, Sheet, Status, SubmenuTrigger } from "../../src";
import "./style.css";

/** Small layouts that only a browser can measure: `?case=kanban`, with `&theme=dark` and `&dir=rtl`. */
const query = new URLSearchParams(location.search);
const dir = query.get("dir") === "rtl" ? "rtl" : "ltr";
document.documentElement.classList.toggle("dark", query.get("theme") === "dark");
document.documentElement.dir = dir;
if (query.has("flush")) document.documentElement.style.setProperty("--drawer-flush", "1");
if (query.has("edge")) document.documentElement.style.setProperty("--shell-inset", "0px");

const card = (title: string) => <KanbanCard key={title}><KanbanCardTitle>{title}</KanbanCardTitle></KanbanCard>;
const cards = ["Client portal", "Invoice export", "Team calendar"].map(card);

const lane = (name: string) => <KanbanColumn key={name} name={name} count={1}>{card(name)}</KanbanColumn>;

const work = defineStatuses({ doing: { label: "In progress", category: "in-progress" }, late: { label: "Overdue", tone: "danger" } });
const tasks = [{ id: "1", name: "Client portal", status: "doing", owner: "Ada Lovelace", due: "12 Oct" }, { id: "2", name: "Invoice export", status: "late", owner: "Bo Smith", due: "14 Oct" }];

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, index) => ({ label, values: { revenue: 24_000 + index * 2_000, net: 6_000 - index * 2_500, target: 25_000 } }));
const series = [{ id: "revenue", label: "Revenue" }, { id: "net", label: "Net", mark: "both" }, { id: "target", label: "Target", mark: "line", dashed: true }] as const;
const chart = (count: number) => <ComboChart data={Array.from({ length: count }, (_, index) => ({ ...months[index % 6]!, label: `${months[index % 6]!.label} ${26 + Math.floor(index / 6)}` }))} series={series} title={`${count} months`} />;

const steps = [{ id: "a", title: "Connect your calendar", done: true }, { id: "b", title: "Invite your team", done: false, actionLabel: "Invite" }];
const narrow = (width: number, children: ReactNode) => <div style={{ width }} data-width={width}>{children}</div>;

class Boundary extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() { return this.state.error ? <pre data-crash>{String(this.state.error)}</pre> : this.props.children; }
}

function MenuInPopover() {
  const [last, setLast] = useState("");
  return <><MenuTrigger><Button>Actions</Button><Popover><Menu onAction={(key) => setLast(String(key))}><MenuItem id="edit">Edit</MenuItem><MenuItem id="copy">Copy</MenuItem></Menu></Popover></MenuTrigger><output>{last}</output></>;
}

function Palette({ width, hasPreview = false }: { width?: "lg" | "xl"; hasPreview?: boolean }) {
  const [marked, setMarked] = useState("");
  return <CommandDialog defaultOpen label="Search" width={width} value={marked} onValueChange={setMarked} {...(hasPreview ? { preview: marked ? <div className="flex flex-col items-start gap-3"><p>{`About ${marked}`}</p><Button size="sm" onPress={() => { document.title = "pressed"; }}>Pin</Button></div> : null } : {})}><CommandInput placeholder="Find" /><CommandList>{["Projects", "Clients", "Docs"].map((name) => <CommandItem key={name}>{name}</CommandItem>)}</CommandList></CommandDialog>;
}

const CASES: Record<string, ReactNode> = {
  kanban: <KanbanBoard aria-label="Board" fill={false} className="h-(--size-step-96)">
    <KanbanColumn name="Direct" count={3}>{cards}</KanbanColumn>
    <KanbanColumn name="Wrapped" count={3}><div className="flex flex-col gap-2">{cards}</div></KanbanColumn>
    <KanbanColumn name="Full height" count={0}><div data-testid="full" className="h-full">Drop area</div></KanbanColumn>
    <KanbanColumn name="Empty" count={0}><KanbanEmptyState message="No items yet" onAction={() => {}} actionLabel="Add item" /></KanbanColumn>
    <KanbanColumn name="Over" count={0} isOver><KanbanEmptyState message="No items yet" isOver onAction={() => {}} actionLabel="Add item" /></KanbanColumn>
  </KanbanBoard>,
  lanes: <>{([["wide", 800, 2], ["narrow", 300, 2], ["single", 300, 1]] as const).map(([name, width, count]) => <div key={name} data-lanes={name} style={{ width }}>
    <KanbanBoard aria-label={name} fill={false}>{["To do", "Done"].slice(0, count).map(lane)}</KanbanBoard>
  </div>)}
    <div data-lanes="own" style={{ width: 300, "--kanban-column-width": "280px" } as CSSProperties}><KanbanBoard aria-label="own" fill={false}>{["To do", "Done"].map(lane)}</KanbanBoard></div>
    <div data-lanes="track" className="overflow-x-auto"><div className="flex w-max">{["To do", "Done"].map(lane)}</div></div>
    <div data-lanes="inline" className="inline-flex">{lane("To do")}</div>
  </>,
  bar: <>{([["one", 1000], ["two", 460]] as const).map(([name, width]) => <div key={name} data-bar={name} style={{ width }}><PageProvider>
    <PageBar headingLevel={2} crumbs={[{ label: "Projects" }]} trailing={<><Button size="sm">Ask</Button><Button size="sm">Account</Button></>} />
    <PageHeader title="Projects" count={23} primaryAction={{ label: "New project", onPress: () => {} }} secondaryActions={[{ label: "Sort the work", onPress: () => {} }]} />
  </PageProvider></div>)}</>,
  header: <div className="py-4"><PageHeader title="Projects" primaryAction={{ label: "New project", onPress: () => {} }} /></div>,
  drawer: <RecordDrawer isOpen onOpenChange={() => {}} recordType="Task" title="Client portal">Details</RecordDrawer>,
  sheet: <Sheet isOpen aria-label="Filters" {...(query.has("padded") ? { className: "p-6" } : {})}>Body</Sheet>,
  bottom: <Sheet isOpen side="bottom" aria-label="Filters">Body</Sheet>,
  calendar: <div data-testid="place"><Calendar aria-label="Date" /></div>,
  groups: <div className="flex flex-col gap-6 p-4">
    <RadioGroup label="Plan"><Radio value="a">Small</Radio><Radio value="b">Large</Radio></RadioGroup>
    <CheckboxGroup label="Days"><Checkbox value="a">Monday</Checkbox><Checkbox value="b">Tuesday</Checkbox></CheckboxGroup>
  </div>,
  signin: <AuthLayout layout="centered" verticalAlign="top" className="min-h-dvh" title="Sign in" footer="Private">Form</AuthLayout>,
  collapsible: <>{[240, 320, 480].map((width) => <div key={width} className="contents">
    {narrow(width, <SetupChecklist title="Set up your workspace" description="Finish these steps to start working." steps={steps} />)}
    {narrow(width, <CollapsibleCard title="Billing summary" summary={<Badge tone="success">Paid in full</Badge>}>Body</CollapsibleCard>)}
  </div>)}</>,
  chart: <>{[4, 6, 12].map((count) => <section key={count} data-count={count} className="min-w-0">{chart(count)}</section>)}</>,
  status: <>
    <p data-row="label" className="text-body"><span data-text>Hxo text</span> <Status of={work} value="doing" variant="label" /></p>
    <p data-row="plain" className="text-body"><span data-text>Hxo text</span> <Status of={work} value="late" variant="label" /></p>
    <p data-row="base" className="text-base"><span data-text>Hxo text</span> <Status of={work} value="doing" variant="label" /></p>
    <DataTable aria-label="Tasks" data={tasks} columns={[{ accessorKey: "name", header: "Name" }, { accessorKey: "status", header: "Status", cell: ({ row }) => <Status of={work} value={row.original.status} variant="label" /> }, { accessorKey: "owner", header: "Owner" }, { accessorKey: "due", header: "Due" }]} />
  </>,
  cardaction: <>{(["default", "large"] as const).flatMap((size) => [true, false].map((described) => <Card key={`${size}${described}`} data-card={`${size}-${described ? "described" : "title"}`}>
    <CardHeader><CardTitle size={size}>Shipments</CardTitle>{described ? <CardDescription>Everything on its way this week.</CardDescription> : null}<CardAction><Badge tone="success">On time</Badge></CardAction></CardHeader>
  </Card>))}
  <Card data-card="button"><CardHeader><CardTitle>Shipments</CardTitle><CardDescription>Everything on its way.</CardDescription><CardAction><Button size="sm">Open</Button></CardAction></CardHeader></Card></>,
  menu: <MenuInPopover />,
  "menu-dialog": <DialogTrigger><Button>Actions</Button><Popover aria-label="Actions"><Menu><MenuItem>Edit</MenuItem><SubmenuTrigger><MenuItem>Move to</MenuItem><Menu><MenuItem>Archive</MenuItem></Menu></SubmenuTrigger></Menu></Popover></DialogTrigger>,
  "menu-plain": <MenuTrigger><Button>Actions</Button><Menu><MenuItem id="edit">Edit</MenuItem><MenuItem id="copy">Copy</MenuItem></Menu></MenuTrigger>,
  resizable: <>{(["line", "grip"] as const).flatMap((variant) => (["horizontal", "vertical"] as const).map((orientation) => <div key={variant + orientation} data-split={`${variant}-${orientation}`} className="h-(--size-step-48) w-full">
    <ResizableGroup orientation={orientation}><ResizablePanel id="a" defaultSize="50%"><Card className="h-full">First</Card></ResizablePanel><ResizableHandle variant={variant} aria-label={`${variant} ${orientation}`} /><ResizablePanel id="b"><Card className="h-full">Second</Card></ResizablePanel></ResizableGroup>
  </div>))}</>,
  palette: <Palette />,
  "palette-lg": <Palette width="lg" />,
  "palette-preview": <Palette hasPreview />,
};

createRoot(document.getElementById("root")!).render(
  <KitProvider locale={dir === "rtl" ? "ar" : "en"}>
    <main className="flex min-h-screen flex-col gap-6 bg-background p-4 text-foreground"><Boundary>{CASES[query.get("case") ?? ""]}</Boundary></main>
  </KitProvider>,
);

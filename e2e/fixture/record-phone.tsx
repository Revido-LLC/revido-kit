import { Ellipsis, ListFilter, Plus, Building2, ChartNoAxesColumnIncreasing, CircleDot, Clock, FileText, FolderKanban, ListChecks, User, TriangleAlert } from "lucide-react";
import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, AttachmentCard, ChatBubble, Badge, Breadcrumbs, Button, Callout, Card, CardAction, CardContent, Checkbox, IconTile, Select, SelectItem, TableTitle, TextField, CardDescription, CardHeader, CardTitle, Checklist, createDataTableColumnHelper, DataTable, Dialog, DialogBody, DialogFooter, DialogHeader, DialogTitle, FileDropZone, KitProvider, Link, ListRow, ListRowButton, ListRows, ListView, Notice, Page, PageContent, PropertyField, PropertyGrid, PropertySelect, PropertyValue, RecordDecisionBar, RecordDrawer, RecordFooter, RecordSection, Sheet, SheetBody, SheetHeader, SheetTitle, Skeleton, StatCard, StatusIcon, Tab, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TabList, TabPanel, Tabs, personOption, priorityOptions, statusOption, type StatusCategory } from "../../src";
import "./style.css";

/** What a phone shows of a record, a message and a table. `?part=drawer|callouts|table`, `&dark`, `&dir=rtl`, `&trail=short|long|one`, `&w=<px>`. */
const params = new URLSearchParams(location.search);
const rtl = params.get("dir") === "rtl";
document.documentElement.classList.toggle("dark", params.has("dark"));
document.documentElement.dir = rtl ? "rtl" : "ltr";
const width = Number(params.get("w")) || undefined;

const TRAILS = {
  long: [{ label: "Triage", href: "#triage" }, { label: "Acme Mobile App", href: "#project" }, { label: "REQ-1042" }],
  short: [{ label: "Work", href: "#work" }, { label: "A-12" }],
  one: [{ label: "A client request with a very long name that cannot fit" }],
};
const none = () => {};

function Drawer() {
  const [index, setIndex] = useState(2);
  return <RecordDrawer embedded isOpen onOpenChange={none} recordType="request" title={params.has("longtitle") ? "Login page shows an error after a password reset on older phones" : "Login page feedback"} recordId={{ label: `REQ-${1040 + index}`, copyValue: `/triage/${1040 + index}` }}
    breadcrumb={<Breadcrumbs items={TRAILS[(params.get("trail") ?? "long") as keyof typeof TRAILS]} />}
    navigation={{ index, total: 5, onPrevious: () => setIndex(index - 1), onNext: () => setIndex(index + 1) }}
    actions={[{ id: "open", label: "Open full page", icon: <FileText />, onAction: none }]}
    banner={<RecordDecisionBar message="Review this item, then convert, relate, dismiss, or mark it triaged." checklist={params.has("checklist") ? [{ id: "a", label: "Acceptance criteria", state: "done" }, { id: "b", label: "Preview link", state: "missing" }] : undefined} primary={{ label: "Mark Triaged", onPress: none }} secondary={{ label: "Claim for me", onPress: none }} />}
    propertyBar={<>
      <Badge tone="info">Client request</Badge>
      <PropertySelect icon={<CircleDot />} label="Status" value={params.has("assigned") ? "doing" : "new"} onChange={none} options={[statusOption("new", "New", "todo"), statusOption("doing", "In progress", "in-progress")]} />
      <PropertySelect icon={<User />} label="Assignee" value={params.has("assigned") ? "sam" : null} onChange={none} options={[personOption({ id: "sam", name: "Sam Lee" })]} allowNone noneLabel="Unassigned" />
      <PropertySelect icon={<ChartNoAxesColumnIncreasing />} label="Priority" value="medium" onChange={none} options={priorityOptions()} />
      {params.has("four") ? <PropertySelect label="Severity" value="high" onChange={none} options={priorityOptions()} /> : null}
    </>}
    rail={params.has("rail") ? <RecordSection title="Tracking"><PropertyGrid><PropertyField label="Owner"><PropertyValue>Sam Lee</PropertyValue></PropertyField><PropertyField label="Milestone"><PropertyValue isEmpty>None</PropertyValue></PropertyField></PropertyGrid></RecordSection> : undefined}>
    <RecordSection title="Description"><p className="m-0 text-body text-foreground-secondary">After a password reset the login page shows an error. It works again after closing the app and opening it a second time.</p></RecordSection>
    <RecordSection title="Details"><PropertyGrid>
      <PropertyField icon={<FolderKanban />} label="Project"><PropertyValue>Acme Mobile App</PropertyValue></PropertyField>
      <PropertyField icon={<FileText />} label="Linked entity"><PropertyValue>ACME-APP</PropertyValue></PropertyField>
      <PropertyField icon={<Building2 />} label="Client"><PropertyValue>Acme Corp</PropertyValue></PropertyField>
      <PropertyField icon={<User />} label="Submitted by"><PropertyValue>Client Admin (client@acme.example)</PropertyValue></PropertyField>
      <PropertyField icon={<Clock />} label="Received"><PropertyValue>16 Dec 2026 at 14:11</PropertyValue></PropertyField>
    </PropertyGrid></RecordSection>
    <RecordSection title="Tasks" count={2}><div className="flex flex-col gap-2 text-body text-foreground"><span className="flex items-center gap-2"><StatusIcon category="in-progress" size={14} aria-hidden />Reproduce on an older phone</span><span className="flex items-center gap-2"><StatusIcon category="todo" size={14} aria-hidden />Clear the old session after a reset</span></div></RecordSection>
    <RecordSection title="Activity"><p className="m-0 text-body text-foreground-secondary">Submitted from the mobile app, 16 Dec at 14:11.</p></RecordSection>
  </RecordDrawer>;
}

const keep = <Button variant="outline">Keep the account</Button>;
const pair = <><Button variant="outline">Not now</Button><Button>Review</Button></>;
function Callouts() {
  return <div className="flex flex-col gap-3 p-4">
    <Callout data-case="stack" tone="warning" title="Last contract ended on 4 January 2027" description="Their account is switched off on 7 January 2027." actions={keep} />
    <Callout data-case="dismiss" tone="info" title="A new preview is available" onDismiss={none} actions={pair}>Review the latest changes before starting QA.</Callout>
    <Callout data-case="compact" density="compact" tone="success" title="Ready for review" description="Every requirement is met." actions={<Button size="sm">Review</Button>} />
    <Callout data-case="banner" layout="banner" tone="warning" title="You are viewing the portal as another person" summary={<Badge size="sm">View only</Badge>} description="Changes are blocked until you allow them." actions={pair} onDismiss={none} />
    <Callout data-case="collapsible" tone="warning" collapsible defaultExpanded title="Ready for QA review, 1 to go" actions={pair}><Checklist items={[{ id: "a", label: "Acceptance criteria", state: "done" }, { id: "b", label: "Preview link", state: "missing" }]} /></Callout>
    <Callout data-case="title-only" tone="info" title="Classify this report as a bug or new scope" actions={pair} />
    <Callout data-case="text" tone="danger" title="Could not save">The message stays readable in light and dark themes.</Callout>
    <Callout data-case="untitled" tone="neutral" description="Preview link saved." onDismiss={none} />
  </div>;
}

type Work = { id: string; title: string; kind: string; project: string; status: string; role: string; points: number };
const WORK: Work[] = [
  { id: "1", title: "Move to the new build", kind: "Module", project: "Customer website", status: "Backlog", role: "QA", points: 8 },
  { id: "2", title: "Accessibility audit", kind: "Feature", project: "Acme Mobile App", status: "Triage", role: "Assignee", points: 5 },
  { id: "3", title: "Faster start on older phones", kind: "Feature", project: "Acme Mobile App", status: "Triage", role: "Product owner", points: 13 },
  { id: "4", title: "API documentation", kind: "Feature task", project: "Acme Mobile App", status: "To do", role: "QA", points: 2 },
];
const CATEGORY: Record<string, StatusCategory> = { Backlog: "backlog", Triage: "in-progress", "To do": "todo" };
const TONE = { Backlog: "neutral", Triage: "warning", "To do": "info" } as const;
const StatusText = ({ status }: { status: string }) => <Badge size="sm" tone={TONE[status as keyof typeof TONE]} icon={<StatusIcon category={CATEGORY[status]!} size={12} aria-hidden />}>{status}</Badge>;
const column = createDataTableColumnHelper<Work>();
const COLUMNS = column.columns([
  column.accessor("title", { header: "Title", cell: ({ row }) => <Link href="#record">{row.original.title}</Link> }),
  column.accessor("status", { header: "Status", cell: ({ getValue }) => <StatusText status={getValue()} /> }), column.accessor("kind", { header: "Type" }), column.accessor("project", { header: "Project" }),
  column.accessor("role", { header: "Role" }), column.accessor("points", { header: "Points" }),
]);
const scroll = params.has("scroll") ? { narrowLayout: "scroll" as const } : {};
function Tables() {
  return <div className="flex flex-col gap-4 p-4">
    <Callout tone="warning" title="Last contract ended on 4 January 2027" description="Their account is switched off on 7 January 2027." actions={keep} icon={params.has("icon") ? ListChecks : undefined} />
    <div className="flex flex-col gap-1"><h2 className="m-0 text-base font-semibold">Open work</h2>
    <DataTable {...scroll} narrowColumns={params.has("plain") ? undefined : { status: "end", role: "end", points: "hidden" }} aria-label="Open work" data={WORK} columns={COLUMNS} columnAlign={{ points: "end" }} selectable={params.has("select")} pageSize={params.has("select") ? 3 : undefined}
      getRowLabel={(row) => row.title} footer={params.has("select") ? [{ content: "Total", colSpan: 6 }, { content: "28" }] : undefined} loading={params.has("loading")} /></div>
  </div>;
}

/** Cells as apps write them: blocks, rows of badges, headers that are components, columns without a value. */
const REAL = column.columns([
  column.display({ id: "expand", header: () => null, cell: () => <Button variant="ghost" size="icon-sm" aria-label="Show parts"><ListChecks aria-hidden /></Button> }),
  column.accessor("title", { header: () => <span>Title</span>, cell: ({ row }) => <div className="flex flex-col"><Link href="#record">{row.original.title}</Link></div> }),
  column.accessor("status", { header: () => <span>Status</span>, cell: ({ getValue }) => <div className="flex items-center gap-1"><StatusText status={getValue()} /><Badge size="sm">New</Badge></div> }),
  column.accessor("kind", { header: "Type", cell: ({ getValue }) => <div>{getValue()}</div> }),
  column.accessor("role", { header: "Role", cell: () => null }),
  column.accessor("points", { header: () => <span>Points</span>, cell: ({ getValue }) => <div className="tabular-nums">{getValue()}</div> }),
  column.display({ id: "actions", header: "Actions", cell: () => <Button variant="ghost" size="icon-sm" aria-label="More"><Ellipsis aria-hidden /></Button> }),
]);
function Real() {
  return <div className="p-4"><DataTable aria-label="Real cells" data={WORK} columns={REAL} columnAlign={{ points: "end", actions: "end" }} getRowLabel={(row) => row.title} footer={[{ content: "Total", colSpan: 5 }, { content: <div>28</div> }, { content: null }]} /></div>;
}

/** Messages and tables beside other parts of the Kit, to see that they belong together. */
function Together() {
  return <div className="flex flex-col gap-4 p-4 sm:p-6">
    <Callout tone="warning" title="Last contract ended on 4 January 2027" description="Their account is switched off on 7 January 2027." actions={keep} />
    <div className="grid grid-cols-2 gap-4"><StatCard label="Open work" value="28" detail="4 due this week" /><StatCard label="Points" value="13" detail="2 more than last week" /></div>
    <DataTable narrowColumns={{ status: "end", role: "end", points: "hidden" }} aria-label="Open work" data={WORK} columns={COLUMNS} columnAlign={{ points: "end" }} getRowLabel={(row) => row.title} />
    <Callout tone="info" title="A new preview is available" onDismiss={none} actions={pair}>Review the latest changes before starting QA.</Callout>
    <Card padding="md"><CardHeader><CardTitle>Files</CardTitle><CardDescription>Shared with the client</CardDescription></CardHeader><CardContent><AttachmentCard item={{ id: "f", name: "Audit.pdf", type: "application/pdf", size: 240000 }} /></CardContent></Card>
    <Callout tone="danger" title="Could not save" description="Check your connection and try again." />
  </div>;
}

/** The other parts that stand on the Card surface or carry an icon tile. */
function More() {
  return <div className="flex flex-col gap-4 p-4 sm:p-6">
    {(["info", "warning", "danger"] as const).map((tone) => <Notice key={tone} tone={tone} emphasis="strong" action={{ label: "Open", onPress: none }}>Confirm the shipping addresses before the handover.</Notice>)}
    <Notice tone="warning">Two addresses are missing.</Notice>
    <Accordion variant="bordered" defaultExpandedKeys={["a"]}><AccordionItem id="a"><AccordionTrigger>Shipping</AccordionTrigger><AccordionContent>Two to three days.</AccordionContent></AccordionItem><AccordionItem id="b"><AccordionTrigger>Returns</AccordionTrigger><AccordionContent>Within thirty days.</AccordionContent></AccordionItem></Accordion>
    <FileDropZone onFiles={none} />
    <Skeleton variant="table" rows={3} columns={3} /><Skeleton variant="card" />
    <ChatBubble messageId="1" sender="Alex" direction="in" time="14:11" text="Here is the invoice." attachments={[{ id: "d", kind: "document", name: "Invoice-48213.pdf", size: "240 KB" }]} />
    <ChatBubble messageId="2" sender="Sam" direction="out" time="14:12" text="And the planning." attachments={[{ id: "e", kind: "document", name: "Planning.xlsx", size: "24 KB", onOpen: none }]} />
  </div>;
}

/** One edge for all: every `data-edge` starts at the same place, whatever the app wraps around it. */
const edge = (name: string) => <p data-edge={name} className="m-0 text-body">{name}</p>;
const Wrapped = ({ name }: { name: string }) => <form className="flex flex-col"><RecordSection title={name}>{edge(name)}</RecordSection></form>;
function Gutters() {
  const place = params.get("in");
  const sections = <><RecordSection title="Direct section">{edge("section")}</RecordSection><Wrapped name="wrapped" /><form className="contents"><RecordSection title="Contents section">{edge("contents")}</RecordSection></form><div><div><RecordSection title="Deep section"><RecordSection title="Nested section">{edge("nested")}</RecordSection></RecordSection></div></div></>;
  if (place === "dialog") return <Dialog isOpen onOpenChange={none}><DialogHeader><DialogTitle>Title</DialogTitle></DialogHeader><DialogBody>{edge("plain")}{sections}</DialogBody></Dialog>;
  if (place === "sheet") return <Sheet isOpen onOpenChange={none}><SheetHeader><SheetTitle>Title</SheetTitle></SheetHeader><SheetBody>{edge("plain")}{sections}</SheetBody></Sheet>;
  if (place === "card") return <div className="p-4"><Card><CardHeader><CardTitle data-edge="title">Title</CardTitle></CardHeader><CardContent>{edge("plain")}{sections}</CardContent></Card></div>;
  if (place === "padded") return <div className="p-4"><Card padding="md">{edge("plain")}{sections}</Card></div>;
  if (place === "page") return <PageContent><Page>{edge("plain")}{sections}</Page></PageContent>;
  return <RecordDrawer embedded isOpen onOpenChange={none} recordType="request" title={<span data-edge="title">Login page feedback</span>} recordId={{ label: "REQ-1042", copyValue: "/triage/1042" }}
    breadcrumb={<Breadcrumbs items={TRAILS.long} />} banner={<div data-edge="banner">Banner</div>} comments={edge("comments")} footer={<RecordFooter hint={<span data-edge="footer">footer</span>} primary={{ label: "Save", onPress: none }} />}
    rail={params.has("rail") ? <><RecordSection title="Rail section"><p data-rail="section" className="m-0">Text</p></RecordSection><form><RecordSection title="Rail wrapped"><p data-rail="wrapped" className="m-0">Text</p></RecordSection></form><p data-rail="plain" className="m-0">Text</p></> : undefined}>
    {edge("plain")}
    <Card data-edge="card" padding="md">A card in the record</Card>
    <Callout data-edge="callout" tone="info" title="A message in the record" />
    {sections}
  </RecordDrawer>;
}

/** A table with columns inside a cell of one that is a list. */
const NESTED = column.columns([column.accessor("title", { header: "Title" }), column.accessor("kind", { header: "Type" }), column.display({ id: "parts", header: "Parts", cell: () => <div data-case="nested-table"><DataTable aria-label="Parts" narrowLayout="scroll" data={WORK.slice(0, 1)} columns={ONE_LINE} getRowLabel={(row) => row.title} /></div> })]);

/** Lists and tables that lie directly on a Card: one frame, one edge. */
function Flush() {
  const head = (title: string) => <CardHeader><CardTitle><span data-edge="title">{title}</span></CardTitle></CardHeader>;
  const table = <DataTable {...scroll} aria-label="Open work" data={WORK} columns={COLUMNS} columnAlign={{ points: "end" }} getRowLabel={(row) => row.title} selectable={params.has("select")} pageSize={params.has("select") ? 3 : undefined} narrowColumns={{ status: "end", role: "end", points: "hidden" }} />;
  return <PageContent><Page>
    <Card data-case="table">{head("Open work")}<div>{table}</div></Card>
    <Card data-case="padded-table">{head("In the content")}<CardContent>{table}</CardContent></Card>
    <Card data-case="padded-card" padding="md">{head("In a padded card")}{table}</Card>
    <Card data-case="outer"><CardContent><Card data-case="inner-table">{table}</Card></CardContent></Card>
    <DataTable aria-label="Outer list" narrowLayout="stack" data={WORK.slice(0, 1)} columns={NESTED} getRowLabel={(row) => row.title} />
    <Card data-case="rows">{head("Messages")}<ListRows role="group" aria-label="Messages"><ListRowButton selected title={<span data-edge="row">Customer enquiry</span>} description="Can you prepare an estimate?" meta="10:32" /><ListRowButton title="Welcome reply" description="A team template" /></ListRows></Card>
    <Card data-case="list">{head("Requests")}<ListView aria-label="Requests" inset="inside" defaultSelectedKeys={["1"]}><ListRow id="1" textValue="Login" title={<span data-edge="row">Login page shows an error</span>} subtitle="Acme" /><ListRow id="2" title="Add an export" subtitle="Harbor Studio" /></ListView></Card>
    <Card data-case="divided">{head("Shipments")}<ListView aria-label="Shipments" divided><ListRow id="1" textValue="Sem" title={<span data-edge="row">Sem van Dijk</span>} subtitle="Eindhoven" /><ListRow id="2" title="Femke Jansen" subtitle="Utrecht" /></ListView></Card>
    <Card data-case="loading">{head("Loading")}<Skeleton variant="list" rows={2} /><Skeleton variant="table" rows={2} columns={3} /></Card>
    <Tabs defaultSelectedKey="a"><TabList aria-label="Views"><Tab id="a">Overview</Tab></TabList><TabPanel id="a"><Card padding="md">First block</Card><PageContent><Card padding="md">Second block, in a page content of its own</Card></PageContent></TabPanel></Tabs>
  </Page></PageContent>;
}

/** What the text of a list does in a padded card, a plain table on a card, rows and buttons that hold two lines. */
const twoLines = (title: string, detail: string) => <div className="flex flex-col"><span>{title}</span><span className="text-xs text-foreground-tertiary">{detail}</span></div>;
const TWO_LINES = column.columns([column.accessor("title", { header: "Title", cell: ({ row }) => twoLines(row.original.title, row.original.project) }), column.accessor("kind", { header: "Type" })]);
const ONE_LINE = column.columns([column.accessor("title", { header: "Title" }), column.accessor("kind", { header: "Type", cell: () => <Button size="icon-sm" variant="ghost" aria-label="Open"><FileText /></Button> })]);
function Fits() {
  const head = (title: string) => <CardHeader><CardTitle><span data-edge="title">{title}</span></CardTitle></CardHeader>;
  const lists = <>
    <ListView aria-label="Milestones" inset="outside" defaultSelectedKeys={["1"]}><ListRow id="1" textValue="Beta" title={<span data-edge="list">Beta release</span>} subtitle="Two days late" /><ListRow id="2" title="Handover" subtitle="Tomorrow" /></ListView>
    <ListRows inset="outside"><ListRowButton selected title={<span data-edge="rows">Customer enquiry</span>} description="Can you prepare an estimate?" /></ListRows></>;
  return <PageContent><Page>
    <Card data-case="content">{head("Overdue milestones")}<CardContent>{lists}</CardContent></Card>
    <Card data-case="padded" padding="md">{head("Overdue milestones")}{lists}</Card>
    <Card data-case="plain-table">{head("Templates")}<Table><TableHeader><TableRow><TableHead><span data-edge="column">Name</span></TableHead><TableHead align="end">Used</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Welcome</TableCell><TableCell align="end">12</TableCell></TableRow><TableRow><TableCell>Reminder</TableCell><TableCell align="end">4</TableCell></TableRow></TableBody></Table></Card>
    <div data-case="two-lines"><DataTable narrowLayout="scroll" aria-label="Two lines" data={WORK.slice(0, 2)} columns={TWO_LINES} getRowLabel={(row) => row.title} /></div>
    <div data-case="one-line"><DataTable narrowLayout="scroll" aria-label="One line" data={WORK.slice(0, 2)} columns={ONE_LINE} getRowLabel={(row) => row.title} /></div>
    <div data-case="buttons" className="flex flex-wrap items-start gap-3">{(["xs", "sm", "md", "lg"] as const).map((size) => <span key={size} className="flex items-start gap-1"><Button size={size} variant="outline">Save</Button><Button size={size} variant="outline" height="content">Save</Button></span>)}</div>
    <div data-case="content-button" className="flex max-w-xs flex-col"><Button variant="outline" height="content">{twoLines("Accessibility audit for the customer portal", "Feature, 5 points")}</Button></div>
  </Page></PageContent>;
}

/** The whole of a list page: a table as one block, with its title, its count, its actions, its rows and its pages. */
const FULL = column.columns([
  column.accessor("title", { header: "Title", cell: ({ row }) => <TableTitle detail={row.original.kind}><Link href="#record">{row.original.title}</Link></TableTitle> }),
  column.accessor("status", { header: "Status", cell: ({ getValue }) => <StatusText status={getValue()} /> }), column.accessor("project", { header: "Project" }),
  column.accessor("role", { header: "Role", enableSorting: false }), column.accessor("points", { header: "Points" }),
  column.display({ id: "actions", cell: () => <Button size="icon-sm" variant="quiet" aria-label="More"><Ellipsis /></Button> }),
]);
function Block() {
  return <div className="flex flex-col gap-4 p-4 sm:p-6">
    <Card><CardHeader><CardTitle>Open work <Badge size="sm">40</Badge></CardTitle><CardDescription>Everything assigned to you across projects.</CardDescription><CardAction><Button variant="outline"><ListFilter />Filters</Button><Button><Plus />New item</Button></CardAction></CardHeader>
      <DataTable aria-label="Open work" data={WORK} columns={FULL} columnAlign={{ points: "end", actions: "end" }} columnWidths={{ actions: "4rem" }} getRowLabel={(row) => row.title} narrowColumns={{ status: "end", role: "hidden", points: "hidden", actions: "hidden" }} total={40} manualPagination pageSize={4} itemLabel="items" selectable={params.has("select")} />
    </Card>
    <Callout tone="warning" title="Last contract ended on 4 January 2027" description="Their account is switched off on 7 January 2027." actions={keep} />
  </div>;
}

/** Small parts beside each other: the same edges, corners and depth. */
function Bits() {
  return <div className="flex flex-col gap-6 p-6">
    <div className="flex flex-wrap gap-3"><Button>Mark triaged</Button><Button variant="outline">Claim for me</Button><Button variant="secondary">Later</Button><Button variant="ghost">Not now</Button><Button variant="danger">Delete</Button><Button variant="outline"><Plus />New item</Button><Button variant="outline" size="icon" aria-label="More"><Ellipsis /></Button></div>
    <div className="flex flex-wrap items-center gap-2">{(["neutral", "warning", "info", "success", "danger", "primary", "category-1", "category-4"] as const).map((tone) => <Badge key={tone} variant="soft" tone={tone}>{tone}</Badge>)}<Badge variant="outline">4 items</Badge><Badge tone="category-2">Design</Badge></div>
    <div className="flex flex-wrap items-center gap-3">{(["soft", "outline", "solid"] as const).flatMap((variant) => (["warning", "info", "default"] as const).map((tone) => <IconTile key={variant + tone} as={CircleDot} size="lg" variant={variant} tone={tone} />))}<IconTile as={CircleDot} size="sm" variant="outline" />{(["soft", "ring", "solid", "outline"] as const).map((variant) => <IconTile key={variant} as={TriangleAlert} size="lg" shape="circle" variant={variant} tone="warning" />)}{(["sm", "md", "lg"] as const).map((size) => <IconTile key={size} as={TriangleAlert} size={size} shape="circle" variant="ring" tone="info" />)}<IconTile as={TriangleAlert} size="lg" variant="ring" /></div>
    <Tabs defaultSelectedKey="a"><TabList aria-label="Views"><Tab id="a">Overview</Tab><Tab id="b">Activity</Tab><Tab id="c">Files</Tab></TabList></Tabs>
    <div className="grid grid-cols-2 gap-4"><TextField label="Search" placeholder="Search tasks" description="By name or number" /><Select label="Status" placeholder="Select status"><SelectItem id="a">Triage</SelectItem></Select></div>
    <div className="flex gap-4"><Checkbox defaultSelected>Selected</Checkbox><Checkbox>Not selected</Checkbox></div>
    <Notice tone="warning" emphasis="strong" action={{ label: "Open", onPress: none }}>Confirm the shipping addresses before the handover.</Notice>
  </div>;
}

/** Every footer in one width: `&w=320|390|600`. The first two must look the same. */
function Footers() {
  const save = { label: "Create deal", onPress: none };
  const cancel = { onPress: none };
  const remove = { label: "Delete", onPress: none };
  const frame = (name: string, footer: ReactNode) => <div data-case={name} className="border-b border-border-subtle">{footer}</div>;
  return <div className="flex flex-col">
    {frame("two", <RecordFooter primary={save} cancel={cancel} />)}
    {frame("dialog", <DialogFooter><Button variant="outline">Cancel</Button><Button>Create deal</Button></DialogFooter>)}
    {frame("one", <RecordFooter primary={save} />)}
    {frame("leading", <RecordFooter primary={save} cancel={cancel} leading={remove} />)}
    {frame("hint", <RecordFooter primary={{ ...save, isDisabled: true, disabledReason: "Give the deal a title and a client." }} cancel={cancel} leading={remove} />)}
    {frame("long", <RecordFooter primary={{ label: "Create the deal and invite the client", onPress: none }} cancel={cancel} />)}
    {frame("long-dialog", <DialogFooter><Button variant="outline">Keep the current version</Button><Button>Create the deal and invite</Button></DialogFooter>)}
    {frame("failed", <RecordFooter primary={{ label: "Save", onPress: () => Promise.reject(new Error("x")) }} cancel={cancel} />)}
  </div>;
}

const parts = { real: Real, footers: Footers, block: Block, bits: Bits, fits: Fits, flush: Flush, gutters: Gutters, more: More, together: Together, drawer: Drawer, callouts: Callouts, table: Tables };
const Part = parts[(params.get("part") ?? "drawer") as keyof typeof parts];
createRoot(document.getElementById("root")!).render(<KitProvider locale={rtl ? "ar" : "en-GB"} motion={false}><main style={{ width }} className="min-h-dvh bg-background text-foreground"><Part /></main></KitProvider>);

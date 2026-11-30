"use client";

import { useState } from "react";
import { Download, Send, Users } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { EmptyState } from "../empty-state/empty-state";
import { InlineRichText } from "../inline-rich-text/inline-rich-text";
import { createDataTableColumnHelper, DataTable } from "./data-table";

type Person = { id: string; name: string; role: string; status: "active" | "invited"; email: string; project: string; location: string };

const PEOPLE: Person[] = [
  { id: "1", name: "Ada Lovelace — client portal engineering", role: "Engineer", status: "active", email: "ada@example.com", project: "Client portal", location: "London" },
  { id: "2", name: "Grace Hopper", role: "Lead", status: "active", email: "grace@example.com", project: "Reporting", location: "New York" },
  { id: "3", name: "Alan Turing", role: "Research", status: "invited", email: "alan@example.com", project: "Automation", location: "Manchester" },
  { id: "4", name: "Katherine Johnson", role: "Analyst", status: "active", email: "katherine@example.com", project: "Client portal", location: "Hampton" },
  { id: "5", name: "Claude Shannon", role: "Engineer", status: "invited", email: "claude@example.com", project: "Reporting", location: "Boston" },
];

const helper = createDataTableColumnHelper<Person>();
const columns = helper.columns([
  helper.accessor("name", { header: "Name", enableSorting: true }),
  helper.accessor("role", { header: "Role", enableSorting: true }),
  helper.accessor("status", {
    header: "Status",
    cell: ({ getValue }) => (
      <Badge tone={getValue() === "active" ? "success" : "neutral"} size="sm">
        {getValue() === "active" ? "Active" : "Invited"}
      </Badge>
    ),
  }),
  helper.accessor("email", { header: "Email" }),
  helper.accessor("project", { header: "Project" }),
  helper.accessor("location", { header: "Location" }),
]);

type PreviewPerson = Pick<Person, "id" | "name" | "role" | "status">;
const PREVIEW_PEOPLE: PreviewPerson[] = [
  { id: "ada", name: "Ada", role: "Dev", status: "active" },
  { id: "grace", name: "Grace", role: "Lead", status: "active" },
  { id: "alan", name: "Alan", role: "QA", status: "invited" },
];
const previewHelper = createDataTableColumnHelper<PreviewPerson>();
const previewColumns = previewHelper.columns([
  previewHelper.accessor("name", { header: "Name" }),
  previewHelper.accessor("role", { header: "Role" }),
  previewHelper.accessor("status", { header: "Status", cell: ({ getValue }) => <Badge size="sm" tone={getValue() === "active" ? "success" : "neutral"}>{getValue() === "active" ? "Active" : "Invited"}</Badge> }),
]);

type Invoice = { id: string; number: string; client: string; project: string; status: "paid" | "sent" | "overdue" | "draft"; issued: string; due: string; total: number; currency: string; month: string };

const INVOICES: Invoice[] = [
  { id: "i1", number: "INV-2026-0142", client: "Northwind Traders", project: "Customer portal rebuild", status: "paid", issued: "2026-10-02", due: "2026-11-01", total: 1284000, currency: "EUR", month: "October" },
  { id: "i2", number: "INV-2026-0143", client: "Acme Studio", project: "Billing automation", status: "overdue", issued: "2026-10-09", due: "2026-11-08", total: 864050, currency: "EUR", month: "October" },
  { id: "i3", number: "INV-2026-0151", client: "Globex Logistics International with a very long registered name", project: "Dispatch dashboard and mobile companion app", status: "sent", issued: "2026-11-03", due: "2026-12-03", total: 2210000, currency: "USD", month: "November" },
  { id: "i4", number: "INV-2026-0152", client: "Initech", project: "Retainer · November", status: "draft", issued: "2026-11-10", due: "2026-12-10", total: 450000, currency: "EUR", month: "November" },
  { id: "i5", number: "INV-2026-0153", client: "Umbrella Health", project: "Compliance reporting", status: "sent", issued: "2026-11-12", due: "2026-12-12", total: 1735500, currency: "EUR", month: "November" },
];

const invoiceHelper = createDataTableColumnHelper<Invoice>();
const STATUS_TONE = { paid: "success", sent: "primary", overdue: "danger", draft: "neutral" } as const;
const STATUS_LABEL = { paid: "Paid", sent: "Sent", overdue: "Overdue", draft: "Draft" } as const;
const invoiceColumns = invoiceHelper.columns([
  invoiceHelper.identifier("number", { header: "Number", enableSorting: true }),
  invoiceHelper.stack("client", { header: "Client", avatar: "company", secondary: (row) => row.project, enableSorting: true }),
  invoiceHelper.status("status", { header: "Status", tone: STATUS_TONE, label: STATUS_LABEL }),
  invoiceHelper.date("issued", { header: "Issued", priority: 4, enableSorting: true }),
  invoiceHelper.date("due", { header: "Due", priority: 3, enableSorting: true }),
  invoiceHelper.money("total", { header: "Total", currency: (row) => row.currency, minorUnits: true, enableSorting: true }),
  invoiceHelper.actions({
    actions: (row) => [{ id: "download", label: `Download ${row.number}`, icon: Download }, { id: "send", label: `Send ${row.number}`, icon: Send }],
    menu: (row) => [{ id: "copy", label: "Copy link" }, { id: "void", label: `Void ${row.number}`, tone: "danger" }],
    menuLabel: (row) => `More actions for ${row.number}`,
  }),
]);

function InvoicesDemo({ appearance = "default", width }: { appearance?: "default" | "elevated"; width?: string }) {
  return (
    <div className="w-full" style={width ? { maxWidth: width } : undefined}>
      <DataTable aria-label="Invoices" data={INVOICES} columns={invoiceColumns} appearance={appearance} hidePagination
        footer={[{ content: "5 invoices", colSpan: 5 }, { content: "€59,436.50" }, { content: "" }]} columnAlign={{ total: "end" }} />
    </div>
  );
}

type Wide = { id: string; number: string; client: string; amount: number; [key: `c${number}`]: string | number };
const WIDE: Wide[] = Array.from({ length: 300 }, (_, row) => ({
  id: `w${row}`, number: `INV-${String(row + 1).padStart(4, "0")}`, client: `Client number ${row + 1}`, amount: (row + 1) * 1234,
  ...Object.fromEntries(Array.from({ length: 9 }, (_, index) => [`c${index}`, `Value ${index + 1} · row ${row + 1}`])),
}));
const wideHelper = createDataTableColumnHelper<Wide>();
const wideColumns = wideHelper.columns([
  wideHelper.identifier("number", { header: "Number", pin: "start" }),
  wideHelper.stack("client", { header: "Client", minWidth: "size-step-48" }),
  ...Array.from({ length: 9 }, (_, index) => wideHelper.accessor(`c${index}` as never, { header: `Field ${index + 1}`, meta: { priority: index > 5 ? 3 : undefined } } as never)),
  wideHelper.money("amount", { header: "Total", currency: "EUR" }),
  wideHelper.actions({ pin: "end", actions: (row) => [{ id: "download", label: `Download ${row.number}`, icon: Download }] }),
]);

type Line = { id: string; item: string; qty: number; price: number };
const LINES: Line[] = Array.from({ length: 40 }, (_, index) => ({ id: `l${index}`, item: `Line item ${index + 1}`, qty: (index % 5) + 1, price: 25000 + index * 1500 }));
const lineHelper = createDataTableColumnHelper<Line>();
const lineColumns = lineHelper.columns([
  lineHelper.stack("item", { header: "Item" }),
  lineHelper.number("qty", { header: "Qty" }),
  lineHelper.money("price", { header: "Price", currency: "EUR", minorUnits: true }),
]);

function SelectableDemo() {
  const [selection, setSelection] = useState<Record<string, true>>({});
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <DataTable
        aria-label="Team members"
        data={PEOPLE}
        columns={columns}
        selectable
        rowSelection={selection}
        onRowSelectionChange={setSelection}
        pageSize={3}
        pageSizeOptions={[2, 3, 5]}
        stickyFirstColumn
        itemLabel="people"
      />
    </div>
  );
}

function PressTotalsDemo() {
  const [pressed, setPressed] = useState("Activate a row; try holding Shift or Command/Ctrl.");
  const entries = [
    { id: "planning", name: "Planning", amount: 5 },
    { id: "delivery", name: "Delivery", amount: 8 },
    { id: "review", name: "Review", amount: 3 },
  ];
  return <div className="flex flex-col gap-2">
    <DataTable aria-label="Sticky totals" data={entries} columns={[{ accessorKey: "name", header: "Entry" }, { accessorKey: "amount", header: "pts" }]}
      stickyHeader stickyFirstColumn stickyFooter columnAlign={{ amount: "end" }} footer={[{ content: "All entries" }, { content: 16 }]}
      maxHeight="8rem" hidePagination
      onRowPress={(row, event) => setPressed(`${row.name} · ${event.pointerType}${event.shiftKey ? " · Shift" : ""}${event.metaKey || event.ctrlKey ? " · Command/Ctrl" : ""}`)} />
    <p role="status" className="text-xs text-foreground-tertiary">{pressed}</p>
  </div>;
}

function UrlStateDemo() {
  // Fixture-only URL state: a consuming app supplies searchParams and its router.
  const [query, setQuery] = useState("sort=name&order=asc&page=1&pageSize=2&filter=active");
  const [opened, setOpened] = useState<string | null>(null);
  const params = new URLSearchParams(query);
  const sort = params.get("sort") ?? "name";
  const desc = params.get("order") === "desc";
  const pageIndex = Number(params.get("page") ?? 1) - 1;
  const pageSize = Number(params.get("pageSize") ?? 2);
  function updateQuery(patch: Record<string, string>) {
    setQuery((previous) => {
      const next = new URLSearchParams(previous);
      for (const [key, value] of Object.entries(patch)) next.set(key, value);
      return next.toString();
    });
  }
  const records = [...PEOPLE].sort((a, b) => String(a[sort as keyof Person]).localeCompare(String(b[sort as keyof Person])) * (desc ? -1 : 1));
  const actionColumns = helper.columns([
    helper.accessor("name", { header: "Name", enableSorting: true }),
    helper.accessor("role", { header: "Role", enableSorting: true }),
    helper.display({ id: "actions", header: "Actions", cell: ({ row }) => <Button variant="ghost" size="sm" aria-label={`Inspect ${row.original.name}`} onPress={() => setOpened(row.original.name)}>Inspect</Button> }),
  ]);
  return <div className="flex w-full flex-col gap-3">
    <DataTable aria-label="URL-controlled people" data={records.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize)} columns={actionColumns}
      manualSorting manualPagination total={records.length} sorting={[{ id: sort, desc }]} pagination={{ pageIndex, pageSize }}
      onSortingChange={(next) => updateQuery({ sort: next[0]?.id ?? "name", order: next[0]?.desc ? "desc" : "asc", page: "1" })}
      onPaginationChange={(next) => updateQuery({ page: String(next.pageIndex + 1), pageSize: String(next.pageSize) })}
      pageSizeOptions={[2, 3, 5]} stickyFirstColumn firstColumnWidth="12rem" itemLabel="people" onRowAction={(row) => setOpened(row.name)}
      rowDataAttributes={(row) => ({ "data-person": row.id })}
      footer={[{ content: "All people", colSpan: 2 }, { content: records.length }]} footerDataAttributes={{ "data-testid": "people-total" }}
      renderGroupHeader={(row, previous) => row.role !== previous?.role ? row.role : null}
      renderRowDetails={(row) => opened === row.name ? <div className="flex flex-wrap items-center justify-between gap-2"><span className="break-all">{row.email} · {row.project}</span><Button variant="ghost" size="sm" onPress={() => setOpened(null)}>Close details</Button></div> : null} />
    <p data-slot="url-state" className="break-all font-mono text-xs text-foreground-secondary">{query}</p>
    <p role="status" className="break-words text-xs text-foreground-tertiary">{opened ? `Opened ${opened}` : "Activate a row or its Inspect action."}</p>
  </div>;
}

export const { meta, examples } = defineExamples(
  {
    component: "DataTable",
    category: "data-display",
    status: "stable",
    description: "Keyboard-accessible data grid. Pass data rows with stable id values and columns built with createDataTableColumnHelper; enable selectable and pageSize as needed.",
    whenToUse: [
      "Admin lists, reports and dense tabular data.",
      "Sortable / paginated / selectable rows of records.",
      "Numeric reports: end-align amount columns with columnAlign and pin the totals row with footer + stickyFooter.",
      "Business lists (invoices, clients, projects): the helper presets money, number, date, identifier, stack, status and actions keep numbers, dates and status on one line, truncate names and give rows icon actions; appearance=\"elevated\" makes the table one calm raised object.",
      "Lists that reload (paging, filters): pass loading with the last known total and give columns a `meta: { width }` (a size-scale step such as \"size-step-32\" or a fraction such as \"1/4\"; the table switches to a fixed layout), so the skeleton keeps the loaded column widths, footer and pagination and nothing jumps when the data arrives.",
    ],
    whenNotToUse: [
      "Work-item lists with inline property pickers — use ListView.",
      "Workflow columns — use KanbanBoard with KanbanColumn.",
    ],
    keyboard: [
      "Arrow keys — move between cells",
      "Enter / Space — activate the focused cell control",
      "Tab — leave the grid for the next page control",
    ],
    tokens: ["muted", "background-hover", "background-selected", "border", "radius-card", "h-row"],
    related: ["Pagination", "ListView", "Checkbox", "Badge", "EmptyState"],
    subcomponents: ["createDataTableColumnHelper"],
    preview: () => <DataTable aria-label="Team preview" data={PREVIEW_PEOPLE} columns={previewColumns} className="w-full" />,
    controls: {
      stickyFirstColumn: { type: "boolean", default: true },
      pageSizeOptions: { type: "boolean", default: true },
    },
    playground: ({ stickyFirstColumn, pageSizeOptions }) => (
      <div className="w-full max-w-xl">
        <DataTable aria-label="Team members" data={PEOPLE} columns={columns} pageSize={3} pageSizeOptions={pageSizeOptions ? [2, 3, 5] : undefined} stickyFirstColumn={stickyFirstColumn} itemLabel="people" />
      </div>
    ),
    playgroundCode: ({ stickyFirstColumn, pageSizeOptions }) => `<DataTable aria-label="Team members" data={people} columns={columns} pageSize={3} itemLabel="people"${stickyFirstColumn ? ' stickyFirstColumn' : ''}${pageSizeOptions ? ' pageSizeOptions={[2, 3, 5]}' : ''} />`,
  },
  [
    {
      name: "Business columns",
      description: "Presets for the columns apps keep hand-rolling: identifier, stack (primary line, quiet second line, optional avatar), status, date, money and a row-actions cell. Numbers, dates, money, status and actions never wrap; the stack truncates with a title; low-priority columns leave the grid as the viewport narrows (priority 2, 3 or 4 = below sm, md or lg; or hideBelow), through the same mechanism as columnHideBelow.",
      render: () => <InvoicesDemo />,
      code: `const helper = createDataTableColumnHelper<Invoice>();
const columns = helper.columns([
  helper.identifier("number", { header: "Number", enableSorting: true }),
  helper.stack("client", { header: "Client", avatar: "company", secondary: (row) => row.project }),
  helper.status("status", { header: "Status", tone: { paid: "success", sent: "primary", overdue: "danger", draft: "neutral" }, label: { paid: "Paid", sent: "Sent", overdue: "Overdue", draft: "Draft" } }),
  helper.date("issued", { header: "Issued", priority: 4 }),   // leaves the grid below lg (1024px)
  helper.date("due", { header: "Due", priority: 3 }),         // leaves below md (768px)
  helper.money("total", { header: "Total", currency: (row) => row.currency, minorUnits: true }),
  helper.actions({
    actions: (row) => [{ id: "download", label: \`Download \${row.number}\`, icon: Download, onPress: () => download(row) }],
    menu: (row) => [{ id: "void", label: \`Void \${row.number}\`, tone: "danger", onPress: () => voidInvoice(row) }],
  }),
]);
<DataTable aria-label="Invoices" data={invoices} columns={columns} appearance="elevated" hidePagination />`,
    },
    {
      name: "Sticky header and pinned columns",
      description: "A wide invoices table of 300 rows in its own scroll area (height): the header stays pinned with an elevation that appears only once the body scrolls under it; Number is pinned to the start and Actions to the end, with an edge shadow only while content is scrolled under them. Pinned columns stack with measured offsets and mirror in right-to-left pages; hidden columns take no part. What works with what: height/maxHeight with the pinned header, pinned columns (meta.pin or the preset pin option), the selection column (pins with them), the footer (pins below, its cells over pinned columns pin too), columnHideBelow and priority (hidden columns leave the offsets), appearance elevated and density: all together. stickyFirstColumn still works; do not combine it with meta.pin on another column. stickyHeader=\"page\" clips sideways, so a wide table with pinned columns uses height instead.",
      render: () => <DataTable aria-label="Wide invoices" appearance="elevated" data={WIDE} columns={wideColumns} selectable height="26rem" pageSize={300} hidePagination itemLabel="invoices" />,
      code: `const helper = createDataTableColumnHelper<Invoice>();
const columns = helper.columns([
  helper.identifier("number", { header: "Number", pin: "start" }),   // meta.pin
  // …ten more columns…
  helper.money("total", { header: "Total", currency: "EUR" }),
  helper.actions({ pin: "end", actions: (row) => [{ id: "download", label: \`Download \${row.number}\`, icon: Download }] }),
]);
// height (or maxHeight) gives the table its own scroll area; the header pins (default with height, maxHeight or appearance="elevated").
<DataTable aria-label="Invoices" appearance="elevated" data={invoices} columns={columns} height="calc(100dvh - 14rem)" selectable />`,
    },
    {
      name: "Drawer lines table",
      description: "A long Lines table inside a drawer: the body scrolls under the pinned header and the totals row stays pinned below (maxHeight with footer).",
      render: () => <div className="w-full max-w-md"><DataTable aria-label="Lines" appearance="elevated" data={LINES} columns={lineColumns} maxHeight="18rem" hidePagination columnAlign={{ qty: "end", price: "end" }} footer={[{ content: "Total", colSpan: 2 }, { content: "€11,160.00" }]} /></div>,
      code: `<DataTable aria-label="Lines" appearance="elevated" data={lines} columns={columns} maxHeight="calc(100dvh - 20rem)" hidePagination
  footer={[{ content: "Total", colSpan: 2 }, { content: formatMoney(total) }]} />   // header and footer pin; stickyHeader and stickyFooter are on by default with maxHeight`,
    },
    {
      name: "Header pinned to the page",
      description: "stickyHeader=\"page\" pins the header to the page (or the closest scrolling ancestor) at stickyOffset, for a table that fits sideways; the offset clears a sticky page bar. A wide table with pinned columns scrolls in its own area instead (height).",
      render: () => <div className="w-full max-w-md"><DataTable aria-label="Lines on the page" data={LINES.slice(0, 8)} columns={lineColumns} stickyHeader="page" stickyOffset="var(--header-height)" hidePagination columnAlign={{ qty: "end", price: "end" }} /></div>,
      code: `<DataTable aria-label="Invoices" data={rows} columns={columns} stickyHeader="page" stickyOffset="var(--header-height)" />   // fits sideways; sticks below the page bar`,
    },
    {
      name: "Elevated appearance",
      description: "appearance=\"elevated\" makes the table one raised object: quiet header, hairline rows, soft hover, accent on the selected row, actions that appear on hover and focus. Compare with the default look.",
      render: () => (
        <div className="flex w-full flex-col gap-8">
          <InvoicesDemo appearance="elevated" />
          <DataTable aria-label="Team members (elevated)" appearance="elevated" data={PEOPLE} columns={columns} selectable pageSize={4} itemLabel="people" renderGroupHeader={(row, previous) => row.role !== previous?.role ? row.role : null} />
          <DataTable aria-label="Loading invoices" appearance="elevated" data={[]} columns={invoiceColumns} loading loadingRows={3} />
          <DataTable aria-label="No invoices" appearance="elevated" data={[]} columns={invoiceColumns} emptyState="No invoices yet. Create the first one from a Client." />
        </div>
      ),
      code: `<DataTable aria-label="Invoices" appearance="elevated" density="comfortable" data={invoices} columns={columns} selectable />
// density="compact" tightens the rows; the default look is unchanged without appearance.`,
    },
    {
      name: "Literal rows and columns",
      description: "JSON-safe accessor keys and scalar rows; use a helper for application renderers.",
      render: () => <DataTable aria-label="People" data={[{ id: "ada", name: "Ada", role: "Engineer" }, { id: "grace", name: "Grace", role: "Lead" }]} columns={[{ accessorKey: "name", header: "Name", enableSorting: true }, { accessorKey: "role", header: "Role" }]} />,
      code: `<DataTable aria-label="People" data={[{ id: "ada", name: "Ada", role: "Engineer" }, { id: "grace", name: "Grace", role: "Lead" }]} columns={[{ accessorKey: "name", header: "Name", enableSorting: true }, { accessorKey: "role", header: "Role" }]} />`,
    },
    {
      name: "Sortable + paginated",
      description: "Click a header to sort; page through rows.",
      render: () => (
        <div className="w-full max-w-xl">
          <DataTable aria-label="Team members" data={PEOPLE} columns={columns} pageSize={3} itemLabel="people" />
        </div>
      ),
      code: `const helper = createDataTableColumnHelper<Person>();
const columns = helper.columns([
  helper.accessor("name", { header: "Name", enableSorting: true }),
  helper.accessor("role", { header: "Role" }),
]);
<DataTable aria-label="Team" data={people} columns={columns} pageSize={20} />`,
    },
    {
      name: "Phone columns",
      description: "`columnHideBelow` leaves secondary columns out on narrow viewports (header, cells and skeletons), so apps do not swap column arrays by hand. Resize the viewport to see Email and Project leave below md and Location below lg.",
      render: () => <DataTable aria-label="Team members" data={PEOPLE} columns={columns} columnHideBelow={{ email: "md", project: "md", location: "lg" }} />,
      code: `<DataTable aria-label="Team" data={people} columns={columns}
  columnHideBelow={{ email: "md", project: "md", location: "lg" }} />`,
    },
    {
      name: "Selectable",
      description: "Shows selectable with DataTable. Use it for admin lists, reports and dense tabular data.",
      render: () => <SelectableDemo />,
      code: `<DataTable selectable rowSelection={selection} onRowSelectionChange={setSelection} … />`,
    },
    {
      name: "Sticky totals, row presses and loading",
      description: "Names, headers and the totals row stay visible while scrolling; the amount column is end-aligned. Row presses retain modifier keys and the row element. Loading and empty results retain headers; while loading, the footer row (as skeletons) and the pagination stay in place, inert, and skeleton cells follow firstColumnWidth, column meta.width / meta.minWidth and columnHideBelow.",
      render: () => <div className="flex w-full max-w-sm flex-col gap-4">
        <PressTotalsDemo />
        <DataTable aria-label="Loading people" data={[]} columns={previewColumns} loading loadingRows={3} />
        <DataTable aria-label="Empty people" data={[]} columns={previewColumns} emptyState={<EmptyState icon={Users} title="No people found" />} />
      </div>,
      code: '<DataTable aria-label="Entries" data={entries} columns={columns} maxHeight="20rem" stickyFirstColumn hidePagination\n  columnAlign={{ amount: "end" }} footer={[{ content: "All entries" }, { content: total }]} stickyFooter\n  onRowPress={(row, event) => openRecord(row.id, { trigger: event.currentTarget, newTab: event.metaKey || event.ctrlKey })} />\n<DataTable aria-label="Team" data={previousPage} columns={columns} manualPagination total={total} loading={isFetching} loadingRows={5} />\n<DataTable aria-label="Team" data={[]} columns={columns} emptyState={<EmptyState icon={Users} title="No people found" />} />',
    },
    {
      name: "URL-controlled rows",
      description: "Manual transforms preserve server results. Update sort/order/page/pageSize in one URL replacement, retaining unrelated parameters. Inspect opens full-width details; group labels and expansion state belong to the app.",
      render: () => <UrlStateDemo />,
      code: `// searchParams and replaceUrl come from the consuming app's router.
const sorting = [{ id: searchParams.get("sort") ?? "name", desc: searchParams.get("order") === "desc" }];
const pagination = { pageIndex: Number(searchParams.get("page") ?? 1) - 1, pageSize: Number(searchParams.get("pageSize") ?? 25) };
function updateUrl(patch) {
  const next = new URLSearchParams(searchParams);
  for (const [key, value] of Object.entries(patch)) next.set(key, String(value));
  replaceUrl(next.toString());
}
<DataTable aria-label="People" data={serverRows} columns={columns} manualSorting manualPagination total={total}
  sorting={sorting} onSortingChange={(next) => updateUrl({ sort: next[0]?.id ?? "name", order: next[0]?.desc ? "desc" : "asc", page: 1 })}
  pagination={pagination} onPaginationChange={(next) => updateUrl({ page: next.pageIndex + 1, pageSize: next.pageSize })}
  pageSizeOptions={[10, 25, 50]} onRowAction={(row) => openRecord(row.id)}
  renderGroupHeader={(row, previous) => row.group !== previous?.group ? row.groupLabel : null}
  renderRowDetails={(row) => expandedIds.has(row.id) ? <Details record={row} /> : null} />
// Domain metadata and totals: spans match the column count.
// rowDataAttributes={(row) => ({ "data-person": row.personId })}
// footer={[{ content: "All entries", colSpan: 2 }, { content: totals.amount }]}
// footerDataAttributes={{ "data-testid": "reconciliation-total" }}
// Independent row controls: helper.display({ id: "actions", header: "Actions", cell: ({ row }) => <Button onPress={() => inspect(row.original)}>Inspect</Button> })`,
    },
    {
      name: "Links and bold in cells",
      description: "Model- or user-written cell text with links and bold, rendered safely with InlineRichText.",
      render: () => {
        type ProjectRow = { id: string; project: string; health: string; keyRisk: string };
        const rows: ProjectRow[] = [
          { id: "d-1", project: "[D-1](https://x.test/dash/deals/D-1)", health: "**on_track**", keyRisk: "~25–28% complete" },
          { id: "d-2", project: "[D-2](https://x.test/dash/deals/D-2)", health: "**at_risk**", keyRisk: "[Review](https://x.test/risks/2) pending" },
          { id: "d-3", project: "[D-3](https://x.test/dash/deals/D-3)", health: "Stable", keyRisk: "1. Core dependency" },
        ];
        const projectHelper = createDataTableColumnHelper<ProjectRow>();
        const projectColumns = projectHelper.columns([
          projectHelper.accessor("project", { header: "Project", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
          projectHelper.accessor("health", { header: "Health", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
          projectHelper.accessor("keyRisk", { header: "Key risk", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
        ]);
        return <DataTable aria-label="Project health and risks" data={rows} columns={projectColumns} hidePagination />;
      },
      code: `type ProjectRow = { id: string; project: string; health: string; keyRisk: string };
const rows: ProjectRow[] = [
  { id: "d-1", project: "[D-1](https://x.test/dash/deals/D-1)", health: "**on_track**", keyRisk: "~25–28% complete" },
  { id: "d-2", project: "[D-2](https://x.test/dash/deals/D-2)", health: "**at_risk**", keyRisk: "[Review](https://x.test/risks/2) pending" },
  { id: "d-3", project: "[D-3](https://x.test/dash/deals/D-3)", health: "Stable", keyRisk: "1. Core dependency" },
];
const helper = createDataTableColumnHelper<ProjectRow>();
const columns = helper.columns([
  helper.accessor("project", { header: "Project", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
  helper.accessor("health", { header: "Health", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
  helper.accessor("keyRisk", { header: "Key risk", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
]);
<DataTable aria-label="Project health and risks" data={rows} columns={columns} />`,
    },
  ],
);

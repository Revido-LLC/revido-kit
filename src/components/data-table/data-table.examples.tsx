"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Card, CardAction, CardHeader, CardTitle } from "../card/card";
import { EmptyState } from "../empty-state/empty-state";
import { InlineRichText } from "../inline-rich-text/inline-rich-text";
import { defineStatuses, Status } from "../status";
import { createDataTableColumnHelper, DataTable } from "./data-table";

type Person = { id: string; name: string; role: string; status: "active" | "invited"; email: string; project: string; location: string };

const PERSON_STATUSES = defineStatuses({ active: { label: "Active", tone: "success" }, invited: { label: "Invited" } });
const INVOICE_STATUSES = defineStatuses({ paid: { label: "Paid", tone: "success" }, open: { label: "Open", tone: "warning" } });

const PEOPLE: Person[] = [
  { id: "1", name: "Nora Lind — client portal engineering", role: "Engineer", status: "active", email: "nora@trailhead.example", project: "Client portal", location: "London" },
  { id: "2", name: "Priya Nair", role: "Lead", status: "active", email: "priya@trailhead.example", project: "Reporting", location: "New York" },
  { id: "3", name: "Tomas Reyes", role: "Research", status: "invited", email: "tomas@trailhead.example", project: "Automation", location: "Manchester" },
  { id: "4", name: "Jonas Wolf", role: "Analyst", status: "active", email: "jonas@trailhead.example", project: "Client portal", location: "Hampton" },
  { id: "5", name: "Milan Kos", role: "Engineer", status: "invited", email: "milan@trailhead.example", project: "Reporting", location: "Boston" },
];

const helper = createDataTableColumnHelper<Person>();
const columns = helper.columns([
  helper.accessor("name", { header: "Name", enableSorting: true }),
  helper.accessor("role", { header: "Role", enableSorting: true }),
  helper.accessor("status", {
    header: "Status",
    cell: ({ getValue }) => <Status of={PERSON_STATUSES} value={getValue()} size="sm" />,
  }),
  helper.accessor("email", { header: "Email" }),
  helper.accessor("project", { header: "Project" }),
  helper.accessor("location", { header: "Location" }),
]);

type PreviewPerson = Pick<Person, "id" | "name" | "role" | "status">;
const PREVIEW_PEOPLE: PreviewPerson[] = [
  { id: "nora", name: "Nora", role: "Dev", status: "active" },
  { id: "priya", name: "Priya", role: "Lead", status: "active" },
  { id: "tomas", name: "Tomas", role: "QA", status: "invited" },
];
const previewHelper = createDataTableColumnHelper<PreviewPerson>();
const previewColumns = previewHelper.columns([
  previewHelper.accessor("name", { header: "Name" }),
  previewHelper.accessor("role", { header: "Role" }),
  previewHelper.accessor("status", { header: "Status", cell: ({ getValue }) => <Status of={PERSON_STATUSES} value={getValue()} size="sm" /> }),
]);

type Invoice = { id: string; number: string; client: string; due: string; status: "paid" | "open"; amount: string };
const INVOICES: Invoice[] = [
  { id: "1", number: "2026-041", client: "Van Dijk Bikes", due: "12 Jan 2027", status: "open", amount: "€ 1.240,00" },
  { id: "2", number: "2026-040", client: "Noor Interiors", due: "4 Jan 2027", status: "open", amount: "€ 860,50" },
  { id: "3", number: "2026-039", client: "Atelier Claes", due: "28 Dec 2026", status: "paid", amount: "€ 2.115,00" },
];
const invoiceHelper = createDataTableColumnHelper<Invoice>();
const invoiceColumns = invoiceHelper.columns([
  invoiceHelper.accessor("client", { header: "Client", enableSorting: true }),
  invoiceHelper.accessor("number", { header: "Number" }),
  invoiceHelper.accessor("due", { header: "Due", enableSorting: true }),
  invoiceHelper.accessor("status", { header: "Status", cell: ({ getValue }) => <Status of={INVOICE_STATUSES} value={getValue()} size="sm" /> }),
  invoiceHelper.accessor("amount", { header: "Amount" }),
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
        getRowLabel={(person) => person.email}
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
      name: "Team members and roles",
      description: "Point each column at a field with accessorKey when the cells only show plain text.",
      render: () => (
        <DataTable
          aria-label="Team members"
          data={[
            { id: "priya", name: "Priya Nair", role: "Product designer" },
            { id: "marco", name: "Marco Silva", role: "Engineer" },
            { id: "lena", name: "Lena Fischer", role: "Project lead" },
          ]}
          columns={[
            { accessorKey: "name", header: "Name", enableSorting: true },
            { accessorKey: "role", header: "Role" },
          ]}
        />
      ),
      code: `<DataTable
  aria-label="Team members"
  data={[
    { id: "priya", name: "Priya Nair", role: "Product designer" },
    { id: "marco", name: "Marco Silva", role: "Engineer" },
    { id: "lena", name: "Lena Fischer", role: "Project lead" },
  ]}
  columns={[
    { accessorKey: "name", header: "Name", enableSorting: true },
    { accessorKey: "role", header: "Role" },
  ]}
/>`,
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
      name: "As a list on a phone",
      description: "Narrower than 32rem, a table of three or more columns becomes a list: the first column with a name is the title, an icon or expand button before it stays before it, and the other values follow under it. `narrowColumns` says where each value goes: `end` beside the title, `title` for another title, `labelled` with the name of its column, or `hidden`. A column of row actions, with an id such as `actions` or `menu`, stands beside the title. Tables that people compare by column keep their columns with `narrowLayout=\"scroll\"`.",
      render: () => (
        <div className="w-full max-w-sm">
          <DataTable aria-label="Invoices on a phone" data={INVOICES} columns={invoiceColumns} columnAlign={{ amount: "end" }} hidePagination
            narrowColumns={{ amount: "end", status: "end", due: "labelled" }} />
        </div>
      ),
      code: `<DataTable aria-label="Invoices" data={invoices} columns={columns} columnAlign={{ amount: "end" }}
  narrowColumns={{ amount: "end", status: "end", due: "labelled" }} />`,
    },
    {
      name: "Rows named by another column",
      description: "The title column is the name of a row for screen readers, at every width. It is the first column with a name; when that is a date, a time or a status, point to the column that says what the row is with `narrowColumns={{ client: \"title\" }}`.",
      render: () => (
        <DataTable aria-label="Sessions" className="w-full max-w-2xl" hidePagination
          data={[{ id: "1", time: "09:00", client: "Harbor Studio", status: "Booked" }, { id: "2", time: "10:30", client: "North Studio", status: "Open" }]}
          columns={[{ accessorKey: "time", header: "Time" }, { accessorKey: "client", header: "Client" }, { accessorKey: "status", header: "Status" }]}
          narrowColumns={{ client: "title", status: "end" }} />
      ),
      code: `<DataTable aria-label="Sessions" data={sessions} columns={columns} narrowColumns={{ client: "title", status: "end" }} />`,
    },
    {
      name: "Cells with several lines",
      description: "`verticalAlign=\"top\"` starts every cell on the first line, for rows with a note or an address of several lines. Rows of one line look the same either way.",
      render: () => (
        <DataTable aria-label="Visits" className="w-full max-w-2xl" hidePagination selectable verticalAlign="top" getRowLabel={(visit) => visit.client}
          data={[
            { id: "1", client: "Harbor Studio", address: "Quay 12, second floor\nRing at the side door\nRotterdam", kind: "Delivery" },
            { id: "2", client: "North Studio", address: "Mill Street 4", kind: "Repair" },
          ]}
          columns={[{ accessorKey: "client", header: "Client" }, { accessorKey: "address", header: "Address", cell: ({ row }) => <span className="whitespace-pre-line">{row.original.address}</span> }, { accessorKey: "kind", header: "Kind", cell: ({ row }) => <Badge>{row.original.kind}</Badge> }]} />
      ),
      code: `<DataTable aria-label="Visits" data={visits} columns={columns} selectable verticalAlign="top" />`,
    },
    {
      name: "In a card",
      description: "A Card gives the table its frame and its title. The header, the rows and the pages below reach the edges of the card, in line with the title. Rows are 48px high; `density=\"compact\"` makes them 36px for long reports.",
      render: () => (
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle><h2>Invoices</h2></CardTitle>
            <CardAction><Button size="sm" variant="outline">Export</Button></CardAction>
          </CardHeader>
          <DataTable aria-label="Invoices" data={INVOICES} columns={invoiceColumns} columnAlign={{ amount: "end" }} pageSize={2} itemLabel="invoices" density="compact" />
        </Card>
      ),
      code: `<Card>
  <CardHeader>
    <CardTitle><h2>Invoices</h2></CardTitle>
    <CardAction><Button size="sm" variant="outline">Export</Button></CardAction>
  </CardHeader>
  <DataTable aria-label="Invoices" data={invoices} columns={columns} columnAlign={{ amount: "end" }} pageSize={25} density="compact" />
</Card>`,
    },
    {
      name: "Selectable",
      description: "Shows selectable with DataTable. Use it for admin lists, reports and dense tabular data. Each row checkbox is named \"Select {row}\"; getRowLabel supplies a readable name (here the email) so a screen reader never announces a technical row id such as a UUID. Without it the row id is used.",
      render: () => <SelectableDemo />,
      code: `<DataTable selectable getRowLabel={(person) => person.email} rowSelection={selection} onRowSelectionChange={setSelection} … />`,
    },
    {
      name: "Column widths and external selection count",
      description: "`columnWidths` keeps columns steady between pages (text past the cap truncates); `hideSelectionSummary` drops the footer's \"n selected\" when a BulkActionBar already shows the count.",
      render: () => <DataTable aria-label="Team widths" data={PEOPLE} columns={columns} selectable rowSelection={{ "1": true }} pageSize={3}
        columnWidths={{ name: "12rem", role: { minWidth: "6rem", maxWidth: "10rem" } }} hideSelectionSummary getRowLabel={(person) => person.email} />,
      code: '<DataTable aria-label="Orders" data={orders} columns={columns} selectable pageSize={25}\n  columnWidths={{ reference: "10rem", customer: { minWidth: "8rem", maxWidth: "16rem" } }}\n  hideSelectionSummary />\n<BulkActionBar count={count} onClear={clear} actions={…} />',
    },
    {
      name: "Sticky totals, row presses and loading",
      description: "Names, headers and the totals row stay visible while scrolling; the amount column is end-aligned. Row presses retain modifier keys and the row element. Loading and empty results retain headers.",
      render: () => <div className="flex w-full max-w-sm flex-col gap-4">
        <PressTotalsDemo />
        <DataTable aria-label="Loading people" data={[]} columns={previewColumns} loading loadingRows={3} />
        <DataTable aria-label="Empty people" data={[]} columns={previewColumns} emptyState={<EmptyState icon={Users} title="No people found" />} />
      </div>,
      code: '<DataTable aria-label="Entries" data={entries} columns={columns} maxHeight="20rem" stickyFirstColumn hidePagination\n  columnAlign={{ amount: "end" }} footer={[{ content: "All entries" }, { content: total }]} stickyFooter\n  onRowPress={(row, event) => openRecord(row.id, { trigger: event.currentTarget, newTab: event.metaKey || event.ctrlKey })} />\n<DataTable aria-label="Team" data={[]} columns={columns} loading loadingRows={5} />\n<DataTable aria-label="Team" data={[]} columns={columns} emptyState={<EmptyState icon={Users} title="No people found" />} />',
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

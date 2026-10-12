"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Badge } from "../badge/badge";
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

export const { meta, examples } = defineExamples(
  {
    component: "DataTable",
    category: "data-display",
    status: "stable",
    description: "Keyboard-accessible data grid. Pass data rows with stable id values and columns built with createDataTableColumnHelper; enable selectable and pageSize as needed.",
    whenToUse: [
      "Admin lists, reports and dense tabular data.",
      "Sortable / paginated / selectable rows of records.",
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
      name: "Selectable",
      render: () => <SelectableDemo />,
      code: `<DataTable selectable rowSelection={selection} onRowSelectionChange={setSelection} … />`,
    },
    {
      name: "Frozen first column",
      description: "Scroll horizontally; names stay visible with a divider only after scrolling.",
      render: () => <div className="w-full max-w-sm"><DataTable aria-label="Team members" data={PEOPLE} columns={columns} pageSize={3} stickyFirstColumn firstColumnWidth="12rem" itemLabel="people" /></div>,
      code: '<DataTable aria-label="Team" data={people} columns={columns} pageSize={20} pageSizeOptions={[10, 20, 50]} stickyFirstColumn firstColumnWidth="12rem" itemLabel="people" />',
    },
  ],
);

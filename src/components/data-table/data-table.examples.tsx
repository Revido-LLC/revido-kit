"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Badge } from "../badge/badge";
import { createDataTableColumnHelper, DataTable } from "./data-table";

type Person = { id: string; name: string; role: string; status: "active" | "invited" };

const PEOPLE: Person[] = [
  { id: "1", name: "Ada Lovelace", role: "Engineer", status: "active" },
  { id: "2", name: "Grace Hopper", role: "Lead", status: "active" },
  { id: "3", name: "Alan Turing", role: "Research", status: "invited" },
  { id: "4", name: "Katherine Johnson", role: "Analyst", status: "active" },
  { id: "5", name: "Claude Shannon", role: "Engineer", status: "invited" },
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
      />
      <p className="text-xs text-foreground-tertiary">
        Selected: {Object.keys(selection).join(", ") || "none"}
      </p>
    </div>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "DataTable",
    category: "data-display",
    status: "stable",
    description: "Data-heavy table — TanStack Table v9 logic with a React Aria keyboard grid.",
    whenToUse: [
      "Admin lists, reports and dense tabular data.",
      "Sortable / paginated / selectable rows of records.",
    ],
    whenNotToUse: [
      "Work-item lists with inline property pickers — use ListView.",
      "Kanban boards — use the app's Kanban patterns.",
    ],
    keyboard: [
      "Arrow keys — move between cells",
      "Enter / Space — activate the focused cell control",
      "Tab — leave the grid for the next page control",
    ],
    tokens: ["muted", "background-hover", "background-selected", "border", "radius-card", "h-row"],
    related: ["ListView", "Checkbox", "Badge", "EmptyState"],
    subcomponents: ["createDataTableColumnHelper"],
    playground: () => (
      <div className="w-full max-w-xl">
        <DataTable aria-label="Team members" data={PEOPLE} columns={columns} pageSize={3} />
      </div>
    ),
  },
  [
    {
      name: "Sortable + paginated",
      description: "Click a header to sort; page through rows.",
      render: () => (
        <div className="w-full max-w-xl">
          <DataTable aria-label="Team members" data={PEOPLE} columns={columns} pageSize={3} />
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
  ],
);

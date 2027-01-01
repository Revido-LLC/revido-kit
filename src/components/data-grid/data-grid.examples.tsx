"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { EmptyState } from "../empty-state/empty-state";
import { DataGrid, type DataGridColumn, type DataGridLinkedRecord } from "./data-grid";

interface RecordRow { id: string; name: string; notes: string; hours: number; budget: number; rate: number; due: string; approved: boolean; status: string; tags: string[]; links: DataGridLinkedRecord[] }
const OPTIONS = [{ id: "planned", label: "Planned", tone: "primary" as const }, { id: "active", label: "Active", tone: "success" as const }];
const RECORDS = [{ id: "website", label: "Website" }, { id: "portal", label: "Client portal" }];
const searchRecords = async (query: string) => RECORDS.filter((record) => record.label.toLowerCase().includes(query.toLowerCase()));
const columns: DataGridColumn<RecordRow>[] = [
  { id: "name", header: "Name", kind: "text", getValue: (row) => row.name },
  { id: "notes", header: "Notes", kind: "longText", getValue: (row) => row.notes },
  { id: "hours", header: "Hours", kind: "number", getValue: (row) => row.hours },
  { id: "budget", header: "Budget", kind: "currency", currency: "EUR", getValue: (row) => row.budget },
  { id: "rate", header: "Complete", kind: "percent", getValue: (row) => row.rate },
  { id: "due", header: "Due", kind: "date", getValue: (row) => row.due },
  { id: "approved", header: "Approved", kind: "checkbox", getValue: (row) => row.approved },
  { id: "status", header: "Status", kind: "singleSelect", options: OPTIONS, getValue: (row) => row.status },
  { id: "tags", header: "Tags", kind: "multiSelect", options: OPTIONS, getValue: (row) => row.tags },
  { id: "links", header: "Related", kind: "link", getValue: (row) => row.links, loadOptions: searchRecords },
  { id: "remaining", header: "Remaining", kind: "computed", getValue: (row) => row.budget * (1 - row.rate), readOnlyReason: "Calculated from budget and completion" },
  { id: "id", header: "Record ID", kind: "readonly", getValue: (row) => row.id, readOnlyReason: "Record IDs cannot be changed" },
];
function makeRow(index: number): RecordRow {
  return { id: String(index + 1), name: ["Client portal", "Website", "Content engine"][index % 3]!, notes: "Review with the client", hours: 24, budget: 4200, rate: 0.25, due: "2026-11-15", approved: false, status: "planned", tags: ["active"], links: [RECORDS[0]!] };
}
function Records({ loading = false, readonly = false, large = false, failure = false }: { loading?: boolean; readonly?: boolean; large?: boolean; failure?: boolean }) {
  const [data, setData] = useState(() => Array.from({ length: large ? 10_000 : 4 }, (_, index) => makeRow(index)));
  const [open, setOpen] = useState("");
  const [rejected, setRejected] = useState(false);
  return <div className="w-full flex flex-col gap-2"><DataGrid aria-label="Projects" data={data} columns={columns} frozenColumns={1} selectable loading={loading}
    emptyState={<EmptyState density="compact" icon="inbox" title="No projects yet" description="Create one to plan its hours and budget." />}
    isReadOnly={readonly} readOnlyReason="This view is locked" height={280} onRowOpen={(row) => setOpen(row.name)}
    onCellCommit={async ({ rowId, columnId, value }) => {
      if (failure && !rejected) { setRejected(true); throw new Error("Connection interrupted. Retry this change."); }
      setData((previous) => previous.map((row) => row.id === rowId ? { ...row, [columnId]: value } : row));
    }} />{open ? <p role="status" className="text-body text-foreground-secondary">Open record: {open}</p> : null}</div>;
}

export const { meta, examples } = defineExamples({
  component: "DataGrid",
  samples: {
    DataGrid: `const [rows, setRows] = useState([{ id: "1", name: "Design", hours: 12 }, { id: "2", name: "Build", hours: 30 }]);

<DataGrid
  aria-label="Hours"
  data={rows}
  columns={[
    { id: "name", header: "Task", kind: "text", getValue: (row) => row.name },
    { id: "hours", header: "Hours", kind: "number", getValue: (row) => row.hours },
  ]}
  emptyState={<EmptyState density="compact" icon="inbox" title="No tasks yet" description="Add a task to plan hours." />}
  onCellCommit={async ({ rowId, columnId, value }) => setRows(rows.map((row) => (row.id === rowId ? { ...row, [columnId]: value } : row)))}
/>`,
  }, category: "data-display", status: "beta",
  description: "Editable, virtualized record grid with typed editors, keyboard navigation and optimistic saves.",
  whenToUse: ["Spreadsheet-style bulk editing of records with application-owned persistence."],
  whenNotToUse: ["Read-only reports or sortable lists — use DataTable.", "A single record with complex validation — use a form."],
  keyboard: ["Arrow keys move the active cell; Enter, F2 or typing starts editing.", "Escape cancels; Enter commits and moves down; Tab/Shift+Tab commit across columns.", "Picker arrows and Enter select options while their popup is open; press Enter again to save.", "Ctrl/Cmd+Enter opens a record. Shift+Enter inserts a newline in long text.", "Focus a resize separator; Left/Right adjusts 10 pixels, Shift adjusts 40."],
  tokens: ["background", "background-raised", "border-subtle", "ring", "radius-card", "shadow-popover"], related: ["DataTable", "MultiComboBox", "NumberField", "DatePicker"],
  preview: () => <DataGrid aria-label="Projects" data={[makeRow(0), makeRow(1)]} columns={columns.slice(0, 1)} showColumnControls={false} height={160} onCellCommit={async () => {}} className="w-full" />,
  controls: { loading: { type: "boolean", default: false }, readonly: { type: "boolean", default: false } },
  playground: ({ loading, readonly }) => <Records loading={loading} readonly={readonly} />,
}, [
  { name: "All column kinds",
  description: "Shows all column kinds with DataGrid. Use it for spreadsheet-style bulk editing of records with application-owned persistence.", render: () => <Records />,
    code: `<DataGrid aria-label="Projects" data={rows} columns={columns} frozenColumns={1} selectable onCellCommit={saveCell} onRowOpen={openDrawer} />` },
  { name: "Read only and loading",
  description: "Shows read only and loading with DataGrid. Use it for spreadsheet-style bulk editing of records with application-owned persistence.", render: () => <div className="w-full flex flex-col gap-4"><Records readonly /><Records loading /></div>,
    code: `<DataGrid aria-label="Projects" data={rows} columns={columns} isReadOnly readOnlyReason="This view is locked" onCellCommit={saveCell} />` },
  { name: "Rollback and retry", description: "Edit a cell. The first save is rejected; Retry succeeds and retains the attempted value.", render: () => <Records failure />,
    code: `<DataGrid aria-label="Projects" data={rows} columns={columns} onCellCommit={saveCell} />` },
  { name: "Ten thousand records",
  description: "Shows ten thousand records with DataGrid. Use it for spreadsheet-style bulk editing of records with application-owned persistence.", render: () => <Records large />,
    code: `<DataGrid aria-label="Projects" data={tenThousandRows} columns={columns} height={360} virtualize onCellCommit={saveCell} />` },
]);

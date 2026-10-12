"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { DataTable, type DataTableProps } from "../components/data-table/data-table";
import { useAgentTarget } from "./bridge";
import { useAgentProposals, type AgentProposalTargetProps, type AgentTargetProps } from "./use-agent-proposals";
import type { AgentResult } from "./types";

export interface AgentDataTableProps<TData extends { id: string }> extends DataTableProps<TData>, AgentTargetProps, Partial<Pick<AgentProposalTargetProps, "reviewer" | "onProposalDecision">> {
  /** Optional app-owned global text filter. It never mutates a row. */
  query?: string;
  onQueryChange?: (query: string) => void;
}

/** Optional table adapter. Commands share human sorting/selection state and validate current rows and columns. */
export function AgentDataTable<TData extends { id: string }>(props: AgentDataTableProps<TData>) {
  const { instanceId, target, version, reviewer, onProposalDecision, query: controlledQuery, ...table } = props;
  const current = useRef(props);
  useLayoutEffect(() => { current.current = props; }, [props]);
  const [localQuery, setQuery] = useState("");
  const [localSorting, setSorting] = useState<NonNullable<typeof table.sorting>>([]);
  const [localSelection, setSelection] = useState<NonNullable<typeof table.rowSelection>>({});
  const query = controlledQuery ?? localQuery;
  const proposals = useAgentProposals({ instanceId, target, version, reviewer, onProposalDecision });
  const sort = (next: NonNullable<typeof table.sorting>) => { if (current.current.sorting === undefined) setSorting(next); current.current.onSortingChange?.(next); };
  const select = (next: NonNullable<typeof table.rowSelection>) => { if (current.current.rowSelection === undefined) setSelection(next); current.current.onRowSelectionChange?.(next); };
  const canSort = (id: string) => current.current.columns.some((column) => {
    const key = column.id ?? ("accessorKey" in column ? String(column.accessorKey).replaceAll(".", "_") : undefined);
    return key === id && column.enableSorting !== false && ("accessorKey" in column || "accessorFn" in column);
  });
  const canSelect = (ids: string[]) => current.current.selectable && new Set(ids).size === ids.length && ids.every((id) => current.current.data.some((row) => row.id === id));
  useAgentTarget("DataTable", instanceId, { target, version, actions: {
    "dataTable.filter": (args, context) => {
      const next = (args as { query: string }).query;
      return proposals.handle(context, () => { if (current.current.query === undefined) setQuery(next); current.current.onQueryChange?.(next); }, next ? `filter rows by “${next}”` : "clear the row filter");
    },
    "dataTable.sort": (args, context) => {
      const { column, direction } = args as { column: string; direction: "asc" | "desc" };
      if (!canSort(column)) return { status: "rejected", reason: "invalid-column" };
      return proposals.handle(context, (): AgentResult => {
        if (!canSort(column)) return { status: "rejected", reason: "invalid-column" };
        sort([{ id: column, desc: direction === "desc" }]);
        return { status: "applied" };
      }, `sort ${column} ${direction === "asc" ? "ascending" : "descending"}`);
    },
    "dataTable.select": (args, context) => {
      const { ids } = args as { ids: string[] };
      if (!canSelect(ids)) return { status: "rejected", reason: "invalid-selection" };
      return proposals.handle(context, (): AgentResult => {
        if (!canSelect(ids)) return { status: "rejected", reason: "invalid-selection" };
        select(Object.fromEntries(ids.map((id) => [id, true])));
        return { status: "applied" };
      }, ids.length ? `select ${ids.length} rows` : "clear row selection");
    },
  } });
  const needle = query.trim().toLocaleLowerCase();
  const filtered = needle ? table.data.filter((row) => Object.values(row).some((value) => ["string", "number", "boolean"].includes(typeof value) && String(value).toLocaleLowerCase().includes(needle))) : table.data;
  return <div data-slot="agent-data-table" className="min-w-0 space-y-3">{proposals.recordProposal}<DataTable {...table} data={filtered} sorting={table.sorting ?? localSorting} onSortingChange={sort} rowSelection={table.rowSelection ?? localSelection} onRowSelectionChange={select} /></div>;
}

"use client";

import { useState } from "react";
import { dataTableActions } from "../../components/data-table/data-table.actions";
import { DataTable, type DataTableProps } from "../../components/data-table/data-table";
import { useKitMessages } from "../../providers/kit-messages";
import { useAgentTarget } from "../bridge";
import type { AgentResult } from "../types";
import { useAgentProposals, type AgentViewTargetProps } from "../use-agent-proposals";
import { useCurrentProps } from "./use-current-props";

export interface AgentDataTableProps<TData extends { id: string }> extends DataTableProps<TData>, AgentViewTargetProps {
  /** Optional app-owned global text filter. It never mutates a row. */
  query?: string;
  onQueryChange?: (query: string) => void;
}

/** Optional table adapter. Commands share human sorting/selection state and validate current rows and columns. */
export function AgentDataTable<TData extends { id: string }>(props: AgentDataTableProps<TData>) {
  const t = useKitMessages();
  const { instanceId, target, version, reviewer, onProposalDecision, query: controlledQuery, ...table } = props;
  const current = useCurrentProps(props);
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
  useAgentTarget(dataTableActions, instanceId, { target, version, actions: {
    "dataTable.filter": ({ query: next }, context) => proposals.handle(context, () => { if (current.current.query === undefined) setQuery(next); current.current.onQueryChange?.(next); }, next ? t("filter rows by “{query}”", { query: next }) : t("clear the row filter")),
    "dataTable.sort": ({ column, direction }, context) => {
      if (!canSort(column)) return { status: "rejected", reason: "invalid-column" };
      return proposals.handle(context, (): AgentResult => {
        if (!canSort(column)) return { status: "rejected", reason: "invalid-column" };
        sort([{ id: column, desc: direction === "desc" }]);
        return { status: "applied" };
      }, direction === "asc" ? t("sort {column} ascending", { column }) : t("sort {column} descending", { column }));
    },
    "dataTable.select": ({ ids }, context) => {
      if (!canSelect(ids)) return { status: "rejected", reason: "invalid-selection" };
      return proposals.handle(context, (): AgentResult => {
        if (!canSelect(ids)) return { status: "rejected", reason: "invalid-selection" };
        select(Object.fromEntries(ids.map((id) => [id, true])));
        return { status: "applied" };
      }, ids.length ? t("select {count} rows", { count: ids.length }) : t("clear row selection"));
    },
  } });
  const needle = query.trim().toLocaleLowerCase();
  const filtered = needle ? table.data.filter((row) => Object.values(row).some((value) => ["string", "number", "boolean"].includes(typeof value) && String(value).toLocaleLowerCase().includes(needle))) : table.data;
  return <div data-slot="agent-data-table" className="flex min-w-0 flex-col gap-3">{proposals.recordProposal}<DataTable {...table} data={filtered} sorting={table.sorting ?? localSorting} onSortingChange={sort} rowSelection={table.rowSelection ?? localSelection} onRowSelectionChange={select} /></div>;
}

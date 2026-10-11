"use client";

import {
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  Cell,
  Checkbox as AriaCheckbox,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
  type Selection,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { checkboxBoxClassName, CheckboxIndicator } from "../checkbox/checkbox";

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});

export type DataTableFeatures = typeof features;

/** Column helper typed to Kit DataTable features — use for `columns` defs. */
export function createDataTableColumnHelper<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>();
}

export interface DataTableProps<TData extends { id: string }> {
  /** Row data. Each row needs a stable `id`. */
  data: TData[];
  /** TanStack column defs (prefer `createDataTableColumnHelper`). */
  columns: ColumnDef<DataTableFeatures, TData, unknown>[];
  /** Accessible name for the table. */
  "aria-label": string;
  /** Enable multi-row checkbox selection (React Aria Table selection). */
  selectable?: boolean;
  /** Controlled selection (row id → selected). */
  rowSelection?: RowSelectionState;
  /** Selection change. */
  onRowSelectionChange?: (selection: RowSelectionState) => void;
  /** Page size; omit to show all rows. */
  pageSize?: number;
  /** Empty placeholder when `data` is empty. */
  emptyState?: ReactNode;
  className?: string;
}

function selectionToRowState(selection: Selection, dataIds: string[]): RowSelectionState {
  if (selection === "all") return Object.fromEntries(dataIds.map((id) => [id, true]));
  return Object.fromEntries([...selection].map((key) => [String(key), true]));
}

function rowStateToKeys(selection: RowSelectionState | undefined): Set<string> | undefined {
  if (!selection) return undefined;
  return new Set(Object.keys(selection).filter((id) => selection[id]));
}

/**
 * Data-heavy table: TanStack Table v9 for sorting, pagination and column
 * defs; React Aria Table for keyboard grid navigation and selection.
 *
 * Use for admin lists, reports and dense data screens. Work-item lists with
 * inline property pickers should use `ListView` instead. Provide an
 * `aria-label` and prefer `createDataTableColumnHelper` for typed columns.
 */
export function DataTable<TData extends { id: string }>({
  data,
  columns,
  "aria-label": ariaLabel,
  selectable = false,
  rowSelection: controlledSelection,
  onRowSelectionChange,
  pageSize,
  emptyState,
  className,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [uncontrolledSelection, setUncontrolledSelection] = useState<RowSelectionState>({});
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: pageSize ?? Math.max(data.length, 1),
  });

  const rowSelection = controlledSelection ?? uncontrolledSelection;

  const table = useTable(
    {
      features,
      data,
      columns,
      getRowId: (row) => row.id,
      state: { sorting, pagination },
      onSortingChange: setSorting,
      onPaginationChange: setPagination,
      autoResetPageIndex: false,
    },
    (state) => ({
      sorting: state.sorting,
      pagination: state.pagination,
    }),
  );

  const rows = table.getRowModel().rows;
  const pageCount = table.getPageCount();
  const headerGroup = table.getHeaderGroups()[0];
  const pageIndex = table.state.pagination?.pageIndex ?? pagination.pageIndex;
  const showPager = Boolean(pageSize) && pageCount > 1;

  if (data.length === 0 && emptyState) {
    return <div data-slot="data-table-empty">{emptyState}</div>;
  }

  return (
    <div data-slot="data-table" className={cn("flex flex-col gap-3", className)}>
      <div className="overflow-x-auto rounded-card border border-border scrollbar-subtle">
        <Table
          aria-label={ariaLabel}
          selectionMode={selectable ? "multiple" : "none"}
          selectedKeys={selectable ? rowStateToKeys(rowSelection) : undefined}
          onSelectionChange={
            selectable
              ? (selection) => {
                  const next = selectionToRowState(
                    selection,
                    data.map((row) => row.id),
                  );
                  if (controlledSelection === undefined) setUncontrolledSelection(next);
                  onRowSelectionChange?.(next);
                }
              : undefined
          }
          className="w-full border-separate border-spacing-0 text-body"
        >
          <TableHeader className="bg-muted">
            {selectable ? (
              <Column className="h-row w-10 border-b border-border px-2">
                <AriaCheckbox slot="selection" className="flex items-center justify-center">
                  {({ isSelected, isIndeterminate, isHovered, isFocusVisible, isDisabled }) => (
                    <span
                      className={checkboxBoxClassName({
                        isSelected,
                        isIndeterminate,
                        isHovered,
                        isFocusVisible,
                        isInvalid: false,
                        isDisabled,
                      })}
                    >
                      <CheckboxIndicator isSelected={isSelected} isIndeterminate={isIndeterminate} />
                    </span>
                  )}
                </AriaCheckbox>
              </Column>
            ) : null}
            {headerGroup?.headers.map((header, index) => {
              const canSort = header.column.getCanSort();
              const sorted = header.column.getIsSorted();
              return (
                <Column
                  key={header.id}
                  id={header.id}
                  isRowHeader={index === 0}
                  allowsSorting={canSort}
                  className="h-row border-b border-border px-3 text-left text-xs font-medium text-foreground-secondary"
                >
                  {header.isPlaceholder ? null : canSort ? (
                    <button
                      type="button"
                      className="inline-flex cursor-pointer items-center gap-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/35"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <table.FlexRender header={header} />
                      {sorted === "asc" ? (
                        <ChevronUp className="size-3.5" aria-hidden />
                      ) : sorted === "desc" ? (
                        <ChevronDown className="size-3.5" aria-hidden />
                      ) : (
                        <ChevronsUpDown className="size-3.5 text-foreground-quaternary" aria-hidden />
                      )}
                    </button>
                  ) : (
                    <table.FlexRender header={header} />
                  )}
                </Column>
              );
            })}
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <Row
                key={row.id}
                id={row.id}
                className={cn(
                  "h-row outline-none transition-colors duration-(--duration-fast) ease-standard",
                  "hover:bg-background-hover focus-visible:bg-background-hover selected:bg-background-selected",
                )}
              >
                {selectable ? (
                  <Cell className="w-10 border-b border-border-subtle px-2">
                    <AriaCheckbox slot="selection" className="flex items-center justify-center" aria-label={`Select ${row.id}`}>
                      {({ isSelected, isIndeterminate, isHovered, isFocusVisible, isDisabled }) => (
                        <span
                          className={checkboxBoxClassName({
                            isSelected,
                            isIndeterminate,
                            isHovered,
                            isFocusVisible,
                            isInvalid: false,
                            isDisabled,
                          })}
                        >
                          <CheckboxIndicator isSelected={isSelected} isIndeterminate={isIndeterminate} />
                        </span>
                      )}
                    </AriaCheckbox>
                  </Cell>
                ) : null}
                {row.getAllCells().map((cell) => (
                  <Cell key={cell.id} className="border-b border-border-subtle px-3 text-foreground">
                    <table.FlexRender cell={cell} />
                  </Cell>
                ))}
              </Row>
            ))}
          </TableBody>
        </Table>
      </div>
      {showPager ? (
        <div className="flex items-center justify-end gap-2">
          <span className="text-xs text-foreground-tertiary">
            Page {pageIndex + 1} of {pageCount}
          </span>
          <Button size="sm" variant="outline" disabled={!table.getCanPreviousPage()} onPress={() => table.previousPage()}>
            Previous
          </Button>
          <Button size="sm" variant="outline" disabled={!table.getCanNextPage()} onPress={() => table.nextPage()}>
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export type { ColumnDef, RowSelectionState, SortingState };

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
import { checkboxBoxClassName, CheckboxIndicator } from "../checkbox/checkbox";
import { Pagination } from "../pagination/pagination";

const selectionWidth = "2.5rem";
// The opaque base blocks scrolled content; the overlay preserves translucent row states.
const stickyCellClassName = "sticky isolate z-10 bg-background before:pointer-events-none before:absolute before:inset-0 before:-z-10 group-hover/row:before:bg-background-hover group-focus-visible/row:before:bg-background-hover group-selected/row:before:bg-background-selected";
const stickyShadowClassName = "after:pointer-events-none after:absolute after:inset-y-0 after:-right-2 after:w-2 after:bg-linear-to-r after:from-border-strong/30 after:to-transparent";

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
  /** Controlled sorting shared with agent adapters and application toolbars. */
  sorting?: SortingState;
  /** Human header-sort changes, using the same literal column IDs. */
  onSortingChange?: (sorting: SortingState) => void;
  /** Page size; omit to show all rows. */
  pageSize?: number;
  /** Optional page-size picker in the shared Pagination footer. */
  pageSizeOptions?: number[];
  /** Plural noun in the range summary. @default "rows" */
  itemLabel?: string;
  /** Pin the first data column and any selection column during horizontal scroll. */
  stickyFirstColumn?: boolean;
  /** First data-column width, in rem or a CSS token. Defaults to 14rem when pinned. */
  firstColumnWidth?: `${number}rem` | `var(--${string})`;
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
  sorting: controlledSorting,
  onSortingChange,
  pageSize,
  pageSizeOptions,
  itemLabel,
  stickyFirstColumn = false,
  firstColumnWidth,
  emptyState,
  className,
}: DataTableProps<TData>) {
  const [uncontrolledSorting, setSorting] = useState<SortingState>([]);
  const sorting = controlledSorting ?? uncontrolledSorting;
  const [scrolled, setScrolled] = useState(false);
  const [previousPageSize, setPreviousPageSize] = useState(pageSize);
  const [uncontrolledSelection, setUncontrolledSelection] = useState<RowSelectionState>({});
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: pageSize ?? Math.max(data.length, 1),
  });

  const rowSelection = controlledSelection ?? uncontrolledSelection;
  // Prop changes reset the page; user changes to the optional size picker stay local.
  if (previousPageSize !== pageSize) {
    setPreviousPageSize(pageSize);
    setPagination({ pageIndex: 0, pageSize: pageSize ?? Math.max(data.length, 1) });
  }
  const effectivePageSize = pageSize === undefined && !pageSizeOptions
    ? Math.max(data.length, 1)
    : Math.max(1, pagination.pageSize);
  const currentPagination = {
    pageSize: effectivePageSize,
    pageIndex: Math.min(pagination.pageIndex, Math.max(0, Math.ceil(data.length / effectivePageSize) - 1)),
  };
  const width = firstColumnWidth ?? (stickyFirstColumn ? "14rem" : undefined);
  const firstColumnStyle = {
    left: stickyFirstColumn ? (selectable ? selectionWidth : 0) : undefined,
    width,
    minWidth: width,
    maxWidth: width,
  };
  const selectionStyle = stickyFirstColumn
    ? { left: 0, width: selectionWidth, minWidth: selectionWidth, maxWidth: selectionWidth }
    : undefined;
  const showShadow = stickyFirstColumn && scrolled;
  const selectedCount = selectable ? Object.values(rowSelection).filter(Boolean).length : 0;

  function changeSelection(next: RowSelectionState) {
    if (controlledSelection === undefined) setUncontrolledSelection(next);
    onRowSelectionChange?.(next);
  }

  const table = useTable(
    {
      features,
      data,
      columns,
      getRowId: (row) => row.id,
      state: { sorting, pagination: currentPagination },
      onSortingChange: (update) => {
        const next = typeof update === "function" ? update(sorting) : update;
        if (controlledSorting === undefined) setSorting(next);
        onSortingChange?.(next);
      },
      onPaginationChange: setPagination,
      autoResetPageIndex: false,
    },
    (state) => ({
      sorting: state.sorting,
      pagination: state.pagination,
    }),
  );

  const rows = table.getRowModel().rows;
  const headerGroup = table.getHeaderGroups()[0];

  if (data.length === 0 && emptyState) {
    return <div data-slot="data-table-empty">{emptyState}</div>;
  }

  return (
    <div data-slot="data-table" className={cn("flex flex-col gap-3", className)}>
      <div
        data-slot="data-table-scroll"
        onScroll={(event) => setScrolled(event.currentTarget.scrollLeft > 0)}
        className="isolate overflow-x-auto rounded-card border border-border scrollbar-subtle"
      >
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
                  changeSelection(next);
                }
              : undefined
          }
          className="w-full border-separate border-spacing-0 bg-background text-body"
        >
          <TableHeader className="bg-muted">
            {selectable ? (
              <Column
                style={selectionStyle}
                className={cn("h-row w-10 border-b border-border px-2", stickyFirstColumn && "sticky left-0 z-20 bg-muted")}
              >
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
                  style={index === 0 ? firstColumnStyle : undefined}
                  data-sticky-shadow={(index === 0 && showShadow) || undefined}
                  className={cn(
                    "h-row border-b border-border px-3 text-left text-xs font-medium whitespace-nowrap text-foreground-secondary",
                    index === 0 && stickyFirstColumn && "sticky z-20 bg-muted",
                    index === 0 && showShadow && stickyShadowClassName,
                  )}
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
                  "group/row h-row outline-none transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none",
                  "hover:bg-background-hover focus-visible:bg-background-hover selected:bg-background-selected",
                )}
              >
                {selectable ? (
                  <Cell style={selectionStyle} className={cn("w-10 border-b border-border-subtle px-2", stickyFirstColumn && stickyCellClassName)}>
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
                {row.getAllCells().map((cell, index) => {
                  const value = cell.getValue();
                  const truncate = index === 0 && Boolean(width);
                  return (
                    <Cell
                      key={cell.id}
                      style={index === 0 ? firstColumnStyle : undefined}
                      data-sticky-shadow={(index === 0 && showShadow) || undefined}
                      className={cn(
                        "border-b border-border-subtle px-3 text-foreground",
                        stickyFirstColumn && "whitespace-nowrap",
                        index === 0 && stickyFirstColumn && stickyCellClassName,
                        index === 0 && showShadow && stickyShadowClassName,
                      )}
                    >
                      {truncate ? (
                        <div className="truncate" style={{ maxWidth: `calc(${width} - 1.5rem)` }} title={typeof value === "string" || typeof value === "number" ? String(value) : undefined}>
                          <table.FlexRender cell={cell} />
                        </div>
                      ) : <table.FlexRender cell={cell} />}
                    </Cell>
                  );
                })}
              </Row>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pagination
        total={data.length}
        page={currentPagination.pageIndex + 1}
        pageSize={effectivePageSize}
        pageSizeOptions={pageSizeOptions}
        itemLabel={itemLabel}
        selectedCount={selectedCount}
        onClearSelection={() => changeSelection({})}
        onPageChange={(next) => table.setPageIndex(next - 1)}
        onPageSizeChange={(next) => setPagination({ pageIndex: 0, pageSize: next })}
        className="px-3"
      />
    </div>
  );
}

export type { ColumnDef, RowSelectionState, SortingState };

"use client";

import { useKitMessages } from "../../providers/kit-messages";
import {
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import {
  Button as AriaButton,
  Cell,
  Checkbox as AriaCheckbox,
  Column,
  Row,
  Table,
  TableBody,
  TableFooter,
  TableHeader,
  type PressEvent,
  type Selection,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { touchTarget } from "../../lib/control-styles";
import { rowState, tableStyle } from "../../lib/surface-styles";
import { checkboxBoxClassName, CheckboxIndicator } from "../checkbox/checkbox";
import { Pagination } from "../pagination/pagination";
import { Skeleton } from "../skeleton/skeleton";

const selectionWidth = "2.5rem";
// The opaque base blocks scrolled content; the overlay preserves translucent row states.
// Hover is added only for interactive rows, so disabled/static rows never tint.
const stickyCellClassName =
// position-exception: sticky cell state and scroll fade overlay table cells
"sticky isolate z-sticky bg-background before:pointer-events-none before:absolute before:inset-0 before:-z-raised group-focus-visible/row:before:bg-background-hover group-selected/row:before:bg-background-selected";
const stickyCellHoverClassName = "group-hover/row:before:bg-background-hover";
const stickyShadowClassName =
// position-exception: sticky cell state and scroll fade overlay table cells
"after:pointer-events-none after:absolute after:inset-y-0 after:-end-2 after:w-(--size-step-2) after:bg-linear-to-r rtl:after:bg-linear-to-l after:from-border-strong/30 after:to-transparent";

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});

export type DataTableFeatures = typeof features;

/** Domain row metadata carried unchanged to the accessible grid row. */
export type DataTableDataAttributes = Record<`data-${string}`, string | number | boolean | undefined>;

/** React Aria pointer/keyboard press, with the activated row available to trigger-dependent callers. */
export type DataTableRowPressEvent = PressEvent & { currentTarget: HTMLTableRowElement };

/** One totals cell; spans allow a leading label to cover multiple columns. */
/** A bounded CSS length for `DataTable` `maxHeight`: rem, vh, dvh, a custom property or calc(). */
export type DataTableMaxHeight = `${number}rem` | `${number}vh` | `${number}dvh` | `var(--${string})` | `calc(${string})`;

export interface DataTableFooterCell {
  content: ReactNode;
  colSpan?: number;
  /** @default the alignment of the first column it covers (from `columnAlign`), else "start" */
  align?: DataTableAlign;
}

/** A CSS length for a `DataTable` column width: rem or a CSS custom property. */
export type DataTableColumnLength = `${number}rem` | `var(--${string})`;

/**
 * Width of one column. A bare length fixes the column (width, min and max); the object form sets
 * any of them, e.g. `{ minWidth: "8rem", maxWidth: "20rem" }`. Text beyond the cap is truncated.
 */
export type DataTableColumnWidth =
  | DataTableColumnLength
  | { width?: DataTableColumnLength; minWidth?: DataTableColumnLength; maxWidth?: DataTableColumnLength };

/** Horizontal alignment of a column's header, cells and footer cells. "end" is for numbers and amounts. */
export type DataTableAlign = "start" | "end";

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
  /** Preserve application/server row order while reporting header sort changes. */
  manualSorting?: boolean;
  /** Controlled TanStack pagination (zero-based pageIndex). Takes precedence over pageSize. */
  pagination?: PaginationState;
  /** Atomic page/size change; adapt pageIndex + 1 to a one-based URL page. */
  onPaginationChange?: (pagination: PaginationState) => void;
  /** Data already contains the current page; do not slice it again. */
  manualPagination?: boolean;
  /** Total rows across all pages when manualPagination is enabled. */
  total?: number;
  /** Page size; omit to show all rows. */
  pageSize?: number;
  /** Optional page-size picker in the shared Pagination footer. */
  pageSizeOptions?: number[];
  /** Omit the built-in footer when the application owns a separate Pagination. */
  hidePagination?: boolean;
  /** Plural noun in the range summary. @default "rows" */
  itemLabel?: string;
  /** Add room for multi-line data and embedded meters. @default "compact" */
  density?: "compact" | "comfortable";
  /** Compatibility marker for alternating rows; no background tint is applied so every body row stays on the page surface. @default false */
  striped?: boolean;
  /** Pin the first data column and any selection column during horizontal scroll. */
  stickyFirstColumn?: boolean;
  /** Pin headers inside the scroll area. Needs a bounded scroll area: set `maxHeight` (which turns this on by default) or a max height via scrollClassName. */
  stickyHeader?: boolean;
  /** Pin a designated data row's cells at the bottom of the scroll area (for a total kept as a data row). */
  stickyBottomRowId?: string;
  /** Pin the footer (totals) row at the bottom of the scroll area. Needs a bounded scroll area. @default true when `maxHeight` is set, else false */
  stickyFooter?: boolean;
  /**
   * Alignment per column id. "end" aligns the header (the sort icon leads), cells, loading skeletons
   * and footer cells to the inline end (right in left-to-right pages, left in right-to-left ones) —
   * use it for numbers and amounts.
   * @default "start"
   */
  columnAlign?: Readonly<Partial<Record<string, DataTableAlign>>>;
  /**
   * Caps the height of the scroll area so long tables scroll inside it. Pagination stays outside.
   * Turns on `stickyHeader` and `stickyFooter` (when a `footer` exists) unless set to false explicitly.
   * Accepts rem, vh, dvh, a CSS variable or calc(), for example "32rem" or "calc(100dvh - 12rem)".
   */
  maxHeight?: DataTableMaxHeight;
  /** Layout classes for the table scroll area. Prefer `maxHeight` for bounding its height. */
  scrollClassName?: string;
  /** First data-column width, in rem or a CSS token. Defaults to 14rem when pinned. */
  firstColumnWidth?: `${number}rem` | `var(--${string})`;
  /**
   * Fixed or bounded width per column id, so columns do not jump between pages or loads. A bare
   * length ("10rem") fixes the column; `{ minWidth, maxWidth, width }` bounds it. Wider text is
   * truncated with the full value in a tooltip title. Wins over `firstColumnWidth` for the first
   * column. Columns not listed keep sizing to their content.
   */
  columnWidths?: Readonly<Partial<Record<string, DataTableColumnWidth>>>;
  /**
   * Hides the table's own "n selected" summary in the footer, for when a `BulkActionBar` (or other
   * UI) already shows the count. Selection itself is unchanged.
   * @default false
   */
  hideSelectionSummary?: boolean;
  /** Empty placeholder when `data` is empty. */
  emptyState?: ReactNode;
  /** Replace data with matching placeholder rows while content loads. */
  loading?: boolean;
  /** Placeholder row count while loading. @default 5 */
  loadingRows?: number;
  /** Activate a record through React Aria pointer/keyboard row actions. */
  onRowAction?: (row: TData) => void;
  /** Row press with modifier keys and its DOM row. Prefer onRowAction when no event is needed. */
  onRowPress?: (row: TData, event: DataTableRowPressEvent) => void;
  /** Readable row name for the selection checkbox ("Select {row}"), such as an invoice number rather than a UUID; blank or omitted uses `id`. */
  getRowLabel?: (row: TData) => string;
  /** Disable interactions on auxiliary data rows such as totals and empty placeholders. */
  isRowDisabled?: (row: TData) => boolean;
  /** Content before a visible row; return null when it continues the previous group. Spans every column. */
  renderGroupHeader?: (row: TData, previousRow: TData | undefined) => ReactNode;
  /** Full-width content after a row; return null while collapsed. Expansion state stays with the owner. */
  renderRowDetails?: (row: TData) => ReactNode;
  /** Domain metadata (data-testid, data-person, etc.) for real data rows only. */
  rowDataAttributes?: (row: TData) => DataTableDataAttributes;
  /**
   * A totals row in the same grid, aligned to columns. Cell spans must sum to the column count.
   * With `stickyFooter` and `stickyFirstColumn`, the cells over the pinned columns (selection and first
   * data column) stay in place while scrolling horizontally. One cell may span both pinned columns;
   * a cell that spans past them is not pinned and scrolls with the rest of the row.
   */
  footer?: readonly DataTableFooterCell[];
  /** Domain metadata on the totals row. */
  footerDataAttributes?: DataTableDataAttributes;
  className?: string;
}

/**
 * React Aria reports select-all as "all" and clear-all as an empty set. Both apply to the rows someone can see and
 * select: disabled rows, other client pages and records held from other server pages keep the state they had.
 */
function selectionToRowState(selection: Selection, current: RowSelectionState, selectableIds: string[], keyFor: (id: string) => string): RowSelectionState {
  if (selection === "all" || selection.size === 0) {
    const onPage = new Set(selectableIds);
    const kept = Object.keys(current).filter((id) => current[id] && !onPage.has(id));
    return Object.fromEntries([...kept, ...(selection === "all" ? selectableIds : [])].map((id) => [id, true]));
  }
  const prefix = keyFor("");
  // Controlled selection may retain records outside the current server page.
  return Object.fromEntries([...selection].flatMap((key) => String(key).startsWith(prefix) ? [[String(key).slice(prefix.length), true]] : []));
}

function rowStateToKeys(selection: RowSelectionState | undefined, keyFor: (id: string) => string): Set<string> | undefined {
  if (!selection) return undefined;
  return new Set(Object.keys(selection).filter((id) => selection[id]).map(keyFor));
}

/**
 * Data-heavy table: TanStack Table v9 for sorting, pagination and column
 * defs; React Aria Table for keyboard grid navigation and selection.
 *
 * Use for admin lists, reports and dense data screens. Work-item lists with
 * inline property pickers should use `ListView` instead. Provide an
 * `aria-label` and prefer `createDataTableColumnHelper` for typed columns.
 * Set manualSorting/manualPagination for already transformed rows; keep URL
 * state in the application, using controlled sorting and pagination.
 */
/**
 * Footer cells always cover every column, the selection column included (callers
 * span it with `colSpan`): React Aria builds keyless placeholder cells for a
 * short footer row and React warns. The last cell stretches over any columns the
 * caller left uncovered.
 */
function footerCells(cells: readonly DataTableFooterCell[], columnCount: number): DataTableFooterCell[] {
  const covered = cells.reduce((sum, cell) => sum + (cell.colSpan ?? 1), 0);
  if (!cells.length || covered >= columnCount) return [...cells];
  const last = cells[cells.length - 1]!;
  return [...cells.slice(0, -1), { ...last, colSpan: (last.colSpan ?? 1) + columnCount - covered }];
}

/** A footer cell with its resolved alignment and, when pinned, its sticky inline-start offset. */
interface FooterCellLayout {
  cell: DataTableFooterCell;
  align: DataTableAlign;
  /** Set when the cell starts in a pinned column (selection or first data column). */
  insetInlineStart?: number | string;
  /** The cell's right edge is the pinned column's edge, where the scroll divider belongs. */
  edgeOfPinnedColumns: boolean;
}

/**
 * Lays out the footer row: an explicit `align` wins, else the first covered column's. With
 * `pinFirstColumns`, cells starting in the selection or first data column stay pinned like the body
 * cells (left 0, or the selection width), and one spanning cell may cover both. A cell that spans past
 * the pinned columns is not pinned.
 */
function footerLayout(cells: readonly DataTableFooterCell[], columnIds: readonly (string | undefined)[], columnAlign: DataTableProps<{ id: string }>["columnAlign"], pinFirstColumns: boolean, selectable: boolean): FooterCellLayout[] {
  const firstDataColumn = selectable ? 1 : 0;
  let start = 0;
  return footerCells(cells, columnIds.length).map((cell) => {
    const columnId = columnIds[start];
    const span = cell.colSpan ?? 1;
    const align = cell.align ?? (columnId === undefined ? undefined : columnAlign?.[columnId]) ?? "start";
    // A cell that reaches past the pinned columns would drag unpinned columns over the scroll area: leave it unpinned.
    const pinned = pinFirstColumns && start <= firstDataColumn && start + span <= firstDataColumn + 1;
    const layout = { cell, align, insetInlineStart: pinned ? (start === 0 ? 0 : selectionWidth) : undefined, edgeOfPinnedColumns: pinned && start + span > firstDataColumn };
    start += span;
    return layout;
  });
}

const endAlignClassName = "text-end tabular-nums";
/** On touch the whole cell presses the checkbox: 44px would reach into the rows above and below. The cell is `relative`. */
const selectionBox =
// position-exception: invisible touch target that fills the checkbox's own cell
"flex items-center justify-center pointer-coarse:after:absolute pointer-coarse:after:inset-0";

export function DataTable<TData extends { id: string }>({
  data,
  columns,
  "aria-label": ariaLabel,
  selectable = false,
  rowSelection: controlledSelection,
  onRowSelectionChange,
  sorting: controlledSorting,
  onSortingChange,
  manualSorting = false,
  pagination: controlledPagination,
  onPaginationChange,
  manualPagination = false,
  total,
  pageSize,
  pageSizeOptions,
  hidePagination = false,
  itemLabel,
  density = "compact",
  striped = false,
  stickyFirstColumn = false,
  stickyHeader: stickyHeaderProp,
  stickyBottomRowId,
  stickyFooter: stickyFooterProp,
  columnAlign,
  maxHeight,
  scrollClassName,
  firstColumnWidth,
  columnWidths,
  hideSelectionSummary = false,
  emptyState,
  loading = false,
  loadingRows = 5,
  onRowAction,
  onRowPress,
  getRowLabel,
  isRowDisabled,
  renderGroupHeader,
  renderRowDetails,
  rowDataAttributes,
  footer,
  footerDataAttributes,
  className,
}: DataTableProps<TData>) {
  const t = useKitMessages();
  // Collections are scoped to each table; stable type prefixes survive SSR/hydration.
  const auxiliaryRowPrefix = "kit-data-table";
  const rowKey = (id: string) => `${auxiliaryRowPrefix}:row:${id}`;
  const columnKey = (id: string) => `${auxiliaryRowPrefix}:column:${id}`;
  const [uncontrolledSorting, setSorting] = useState<SortingState>([]);
  const sorting = controlledSorting ?? uncontrolledSorting;
  const [scrolled, setScrolled] = useState(false);
  const [previousPageSize, setPreviousPageSize] = useState(pageSize);
  const [uncontrolledSelection, setUncontrolledSelection] = useState<RowSelectionState>({});
  const [uncontrolledPagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: pageSize ?? Math.max(data.length, 1),
  });
  const pagination = controlledPagination ?? uncontrolledPagination;
  const totalRows = manualPagination ? (total ?? data.length) : data.length;

  const rowSelection = controlledSelection ?? uncontrolledSelection;
  // Prop changes reset the page; user changes to the optional size picker stay local.
  if (previousPageSize !== pageSize) {
    setPreviousPageSize(pageSize);
    setPagination({ pageIndex: 0, pageSize: pageSize ?? Math.max(data.length, 1) });
  }
  const effectivePageSize = controlledPagination === undefined && pageSize === undefined && !pageSizeOptions
    ? Math.max(data.length, 1)
    : Math.max(1, pagination.pageSize);
  const currentPagination = {
    pageSize: effectivePageSize,
    pageIndex: Math.max(0, Math.min(pagination.pageIndex, Math.max(0, Math.ceil(totalRows / effectivePageSize) - 1))),
  };
  const width = firstColumnWidth ?? (stickyFirstColumn ? "14rem" : undefined);
  const firstColumnStyle = {
    insetInlineStart: stickyFirstColumn ? (selectable ? selectionWidth : 0) : undefined,
    width,
    minWidth: width,
    maxWidth: width,
  };
  /** Inline size styles for a column, merging the first-column pin/width with `columnWidths`. */
  function columnStyle(index: number, columnId: string): CSSProperties | undefined {
    const base = index === 0 ? firstColumnStyle : undefined;
    const custom = columnWidths?.[columnId];
    if (!custom) return base;
    const sized = typeof custom === "string" ? { width: custom, minWidth: custom, maxWidth: custom } : custom;
    return { ...base, ...sized };
  }
  /** Size past which cell text is truncated, or undefined when the column is unbounded. */
  function columnCap(index: number, columnId: string): string | undefined {
    const custom = columnWidths?.[columnId];
    if (custom) return typeof custom === "string" ? custom : (custom.maxWidth ?? custom.width);
    return index === 0 ? width : undefined;
  }
  const selectionStyle = stickyFirstColumn
    ? { insetInlineStart: 0, width: selectionWidth, minWidth: selectionWidth, maxWidth: selectionWidth }
    : undefined;
  const showShadow = stickyFirstColumn && scrolled;
  const selectedCount = selectable ? Object.values(rowSelection).filter(Boolean).length : 0;
  const rowHeight = density === "comfortable" ? "h-(--size-step-12)" : "h-row";

  function changeSelection(next: RowSelectionState) {
    if (controlledSelection === undefined) setUncontrolledSelection(next);
    onRowSelectionChange?.(next);
  }

  function changePagination(next: PaginationState) {
    if (controlledPagination === undefined) setPagination(next);
    onPaginationChange?.(next);
  }

  const table = useTable(
    {
      features,
      data,
      columns,
      manualSorting,
      manualPagination,
      getRowId: (row) => row.id,
      state: { sorting, pagination: currentPagination },
      onSortingChange: (update) => {
        const next = typeof update === "function" ? update(sorting) : update;
        if (controlledSorting === undefined) setSorting(next);
        onSortingChange?.(next);
      },
      onPaginationChange: (update) => changePagination(typeof update === "function" ? update(currentPagination) : update),
      autoResetPageIndex: false,
    },
    (state) => ({
      sorting: state.sorting,
      pagination: state.pagination,
    }),
  );

  const rows = table.getRowModel().rows;
  const headerGroup = table.getHeaderGroups()[0];
  const columnIds = [...(selectable ? [undefined] : []), ...(headerGroup?.headers.map((header) => header.column.id) ?? [])];
  const stickyHeader = stickyHeaderProp ?? maxHeight !== undefined;
  const stickyFooter = stickyFooterProp ?? maxHeight !== undefined;
  const footerRow = footer && !loading ? footerLayout(footer, columnIds, columnAlign, stickyFooter && stickyFirstColumn, selectable) : null;

  return (
    <div data-slot="data-table" aria-busy={loading || undefined} className={cn("flex min-w-0 flex-col gap-3", className)}>
      {loading ? <span role="status" className="sr-only">{t("Loading {label}", { label: ariaLabel })}</span> : null}
      <div
        data-slot="data-table-scroll"
        style={maxHeight ? { maxHeight } : undefined}
        onScroll={(event) => setScrolled(event.currentTarget.scrollLeft !== 0)}
        // `relative` keeps hidden text for screen readers inside: in a wide table it would make the page itself scroll.
        className={cn("relative isolate overflow-auto rounded-card border border-border scrollbar-subtle", scrollClassName)}
      >
        <Table
          aria-label={ariaLabel}
          sortDescriptor={sorting[0] ? { column: columnKey(sorting[0].id), direction: sorting[0].desc ? "descending" : "ascending" } : undefined}
          onSortChange={(descriptor) => table.setSorting([{ id: String(descriptor.column).slice(`${auxiliaryRowPrefix}:column:`.length), desc: descriptor.direction === "descending" }])}
          onRowAction={!loading && onRowAction ? (key) => {
            const row = data.find((item) => rowKey(item.id) === String(key));
            if (row) onRowAction(row);
          } : undefined}
          selectionMode={selectable && !loading ? "multiple" : "none"}
          selectedKeys={selectable ? rowStateToKeys(rowSelection, rowKey) : undefined}
          onSelectionChange={
            selectable
              ? (selection) => {
                  const next = selectionToRowState(
                    selection,
                    rowSelection,
                    rows.flatMap((row) => isRowDisabled?.(row.original) ? [] : [row.id]),
                    rowKey,
                  );
                  changeSelection(next);
                }
              : undefined
          }
          className="w-full border-separate border-spacing-0 bg-background text-body"
        >
          <TableHeader className={tableStyle.header}>
            {selectable ? (
              <Column
                key="select"
                style={selectionStyle}
                className={cn("relative h-row w-(--size-step-10) border-b border-border px-2", tableStyle.header, stickyFirstColumn && "sticky start-0 z-sticky", stickyHeader && "sticky top-0 z-sticky", stickyFirstColumn && stickyHeader && "z-sticky-corner")}
              >
                <AriaCheckbox slot="selection" isDisabled={loading} className={selectionBox}>
                  {({ isSelected, isIndeterminate, isHovered, isFocusVisible, isDisabled }) => (
                    <span
                      className={checkboxBoxClassName({
                        isSelected,
                        isIndeterminate,
                        isHovered: isHovered && !isDisabled,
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
              const canSort = !loading && header.column.getCanSort();
              const sorted = header.column.getIsSorted();
              const end = columnAlign?.[header.column.id] === "end";
              const headerText = typeof header.column.columnDef.header === "string" ? header.column.columnDef.header : undefined;
              return (
                <Column
                  key={header.id}
                  id={columnKey(header.id)}
                  isRowHeader={index === 0}
                  allowsSorting={canSort}
                  style={columnStyle(index, header.column.id)}
                  data-sticky-shadow={(index === 0 && showShadow) || undefined}
                  className={cn(
                    "h-row border-b border-border px-3 text-start whitespace-nowrap", tableStyle.header,
                    end && "text-end",
                    index === 0 && stickyFirstColumn && "sticky z-sticky",
                    stickyHeader && "sticky top-0 z-sticky",
                    index === 0 && stickyFirstColumn && stickyHeader && "z-sticky-corner",
                    index === 0 && showShadow && stickyShadowClassName,
                  )}
                >
                  {header.isPlaceholder ? null : canSort ? (
                    <AriaButton
                      type="button"
                      slot={null}
                      className={cn(touchTarget, "group/sort relative inline-flex max-w-full cursor-pointer items-center gap-1 outline-none transition-colors duration-(--duration-fast) ease-standard hover:text-foreground pressed:opacity-75 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none", end && "flex-row-reverse")}
                      onPress={(event) => header.column.toggleSorting(undefined, event.shiftKey)}
                    >
                      <span className="min-w-0 truncate" title={headerText}><table.FlexRender header={header} /></span>
                      {sorted === "asc" ? (
                        <ChevronUp className="size-(--size-step-3-5) shrink-0" aria-hidden />
                      ) : sorted === "desc" ? (
                        <ChevronDown className="size-(--size-step-3-5) shrink-0" aria-hidden />
                      ) : (
                        <ChevronsUpDown className="size-(--size-step-3-5) shrink-0 text-foreground-quaternary transition-colors group-hover/sort:text-foreground" aria-hidden />
                      )}
                    </AriaButton>
                  ) : headerText ? <div className="truncate" title={headerText}>{headerText}</div> : (
                    <table.FlexRender header={header} />
                  )}
                </Column>
              );
            })}
          </TableHeader>
          <TableBody renderEmptyState={() => <div data-slot="data-table-empty" className="p-6">{emptyState ?? t("No rows")}</div>}>
            {loading ? Array.from({ length: Math.max(1, Math.floor(loadingRows)) }, (_, index) => <Row key={`loading-${index}`} id={`loading-${index}`} data-slot="data-table-loading-row" className={rowHeight} textValue={t("Loading")} isDisabled>
              {selectable ? <Cell key="select" style={selectionStyle} className={cn("border-b border-border-subtle px-2", stickyFirstColumn && stickyCellClassName)}><Skeleton className="size-(--size-step-4)" /></Cell> : null}
              {headerGroup?.headers.map((header, cellIndex) => {
                const end = columnAlign?.[header.column.id] === "end";
                return <Cell key={header.id} style={columnStyle(cellIndex, header.column.id)} className={cn("border-b border-border-subtle px-3", end && "text-end", cellIndex === 0 && stickyFirstColumn && stickyCellClassName)}><Skeleton className={cn("h-(--size-step-3-5) w-full min-w-(--size-step-16)", end && "inline-block w-2/3")} /></Cell>;
              })}
            </Row>) : rows.flatMap((row, rowIndex) => {
              const groupHeader = renderGroupHeader?.(row.original, rows[rowIndex - 1]?.original);
              const details = renderRowDetails?.(row.original);
              const columnCount = (headerGroup?.headers.length ?? 0) + (selectable ? 1 : 0);
              const disabled = isRowDisabled?.(row.original) ?? false;
              const interactive = !disabled && Boolean(onRowAction || onRowPress);
              const stickyBottom = row.original.id === stickyBottomRowId;
              return [
              groupHeader != null && groupHeader !== false ? <Row key={`${auxiliaryRowPrefix}-group-${row.id}`} id={`${auxiliaryRowPrefix}-group-${row.id}`} data-slot="data-table-group" isDisabled>
                <Cell colSpan={columnCount} className={cn("border-b border-border px-3 py-2", tableStyle.groupHeader)}>{groupHeader}</Cell>
              </Row> : null,
              <Row
                {...rowDataAttributes?.(row.original)}
                key={row.id}
                id={rowKey(row.id)}
                isDisabled={disabled}
                data-striped={(striped && rowIndex % 2 === 1) || undefined}
                data-interactive={interactive || undefined}
                onAction={onRowPress && !disabled ? () => undefined : undefined}
                onPress={onRowPress && !disabled ? (event) => onRowPress(row.original, Object.assign(event, { currentTarget: event.target as HTMLTableRowElement })) : undefined}
                className={cn(
                  "group/row", rowHeight, tableStyle.row,
                  "outline-none transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none",
                  disabled
                    ? "selected:bg-background-selected"
                    : interactive
                      ? rowState
                      : "focus-visible:bg-background-hover selected:bg-background-selected",
                  interactive && "cursor-pointer",
                )}
              >
                {selectable ? (
                  <Cell key="select" style={selectionStyle} className={cn("relative w-(--size-step-10) border-b border-border-subtle px-2", stickyFirstColumn && stickyCellClassName, stickyFirstColumn && interactive && stickyCellHoverClassName, stickyBottom && "sticky bottom-0 z-sticky bg-background", stickyFirstColumn && stickyBottom && "z-sticky-corner")}>
                    <AriaCheckbox slot="selection" className={selectionBox} aria-label={t("Select {row}", { row: getRowLabel?.(row.original).trim() || row.id })}>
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
                  const cap = columnCap(index, cell.column.id);
                  return (
                    <Cell
                      key={cell.id}
                      style={columnStyle(index, cell.column.id)}
                      data-sticky-shadow={(index === 0 && showShadow) || undefined}
                      className={cn(
                        "border-b border-border-subtle px-3 text-foreground",
                        columnAlign?.[cell.column.id] === "end" && endAlignClassName,
                        stickyFirstColumn && "whitespace-nowrap",
                        index === 0 && stickyFirstColumn && stickyCellClassName,
                        index === 0 && stickyFirstColumn && interactive && stickyCellHoverClassName,
                        index === 0 && showShadow && stickyShadowClassName,
                        stickyBottom && "sticky bottom-0 z-sticky bg-background",
                        index === 0 && stickyFirstColumn && stickyBottom && "z-sticky-corner",
                      )}
                    >
                      {cap ? (
                        <div className="truncate" style={{ maxWidth: `calc(${cap} - 1.5rem)` }} title={typeof value === "string" || typeof value === "number" ? String(value) : undefined}>
                          <table.FlexRender cell={cell} />
                        </div>
                      ) : <table.FlexRender cell={cell} />}
                    </Cell>
                  );
                })}
              </Row>,
              details != null && details !== false ? <Row key={`${auxiliaryRowPrefix}-details-${row.id}`} id={`${auxiliaryRowPrefix}-details-${row.id}`} data-slot="data-table-details" isDisabled>
                <Cell colSpan={columnCount} className={cn("border-b border-border-subtle p-4 text-body text-foreground", tableStyle.row)}>{details}</Cell>
              </Row> : null,
              ];
            })}
          </TableBody>
          {footerRow ? <TableFooter data-slot="data-table-footer">
            <Row {...footerDataAttributes} key={`${auxiliaryRowPrefix}-footer`} id={`${auxiliaryRowPrefix}-footer`} isDisabled>
              {footerRow.map(({ cell, align, insetInlineStart, edgeOfPinnedColumns }, index) => <Cell
                key={`footer-${index}`}
                colSpan={cell.colSpan}
                style={insetInlineStart === undefined ? undefined : { insetInlineStart }}
                data-sticky-shadow={(edgeOfPinnedColumns && showShadow) || undefined}
                className={cn(
                  "border-t border-border px-3 py-2", tableStyle.footer,
                  align === "end" && endAlignClassName,
                  stickyFooter && "sticky bottom-0 z-sticky",
                  insetInlineStart !== undefined && "z-sticky-corner",
                  edgeOfPinnedColumns && showShadow && stickyShadowClassName,
                )}
              >{cell.content}</Cell>)}
            </Row>
          </TableFooter> : null}
        </Table>
      </div>
      {!hidePagination && !loading && totalRows > 0 ? <Pagination
        total={totalRows}
        page={currentPagination.pageIndex + 1}
        pageSize={effectivePageSize}
        pageSizeOptions={pageSizeOptions}
        itemLabel={itemLabel}
        selectedCount={hideSelectionSummary ? 0 : selectedCount}
        onClearSelection={() => changeSelection({})}
        onPaginationChange={({ page, pageSize: nextSize }) => changePagination({ pageIndex: page - 1, pageSize: nextSize })}
        className="px-3"
      /> : null}
    </div>
  );
}

export type { ColumnDef, PaginationState, RowSelectionState, SortingState };

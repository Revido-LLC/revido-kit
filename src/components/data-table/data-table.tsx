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
  type CellData,
  type RowData,
  type TableFeatures,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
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
import { elevatedTableStyle, rowState, surfaceTier, tableStyle } from "../../lib/surface-styles";
import { useMediaQuery } from "../../lib/use-media-query";
import { checkboxBoxClassName, CheckboxIndicator } from "../checkbox/checkbox";
import { Pagination } from "../pagination/pagination";
import { Skeleton } from "../skeleton/skeleton";
import { DataTableAppearanceContext, withColumnPresets } from "./data-table.columns";
import { pinnedShareExceeded, pinnedTotals, pinPlacements, scrollEdges, type PinColumn } from "./data-table.pin";
import { alignOf, breakpointOf, columnClassName, type DataTableColumnKind, type DataTablePriority } from "./data-table.meta";

// The package builds without Node types. Consumer bundlers replace `process.env.NODE_ENV`.
declare const process: { env: { NODE_ENV?: string } };

/** Development only. Bundlers replace `process.env.NODE_ENV`; a browser without a bundler has no `process`, so the read is guarded. */
function isDevelopment(): boolean {
  try { return process.env.NODE_ENV !== "production"; } catch { return false; }
}

const selectionWidth = "2.5rem";
// The opaque base blocks scrolled content; the overlay preserves translucent row states.
const stickyCellClassName =
// position-exception: sticky cell state and scroll fade overlay table cells
"sticky isolate z-sticky bg-background before:pointer-events-none before:absolute before:inset-0 before:-z-raised group-hover/row:before:bg-background-hover group-focus-visible/row:before:bg-background-hover group-selected/row:before:bg-background-selected";
const elevatedStickyCellClassName = stickyCellClassName.replace("bg-background ", `${surfaceTier.raised} `);
// The edge shadow of a pinned column appears only while content is scrolled under it; RTL flips the gradient.
const pinEdgeClassName = {
  start:
    // position-exception: pinned-column edge shadow overlays the cell
    "after:pointer-events-none after:absolute after:inset-y-0 after:-end-2 after:w-(--size-step-2) after:bg-linear-to-r rtl:after:bg-linear-to-l after:from-border-strong/30 after:to-transparent",
  end:
    // position-exception: pinned-column edge shadow overlays the cell
    "after:pointer-events-none after:absolute after:inset-y-0 after:-start-2 after:w-(--size-step-2) after:bg-linear-to-l rtl:after:bg-linear-to-r after:from-border-strong/30 after:to-transparent",
} as const;
// The pinned header's elevation appears only while the body scrolls under it.
const headerElevationClassName =
// position-exception: elevation shadow under a stuck header cell
"after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-(--size-step-2) after:bg-linear-to-b after:from-border-strong/30 after:to-transparent";
const SELECTION_ID = "__selection";
const stickyShadowClassName =
// position-exception: sticky cell state and scroll fade overlay table cells
"after:pointer-events-none after:absolute after:inset-y-0 after:-end-2 after:w-(--size-step-2) after:bg-linear-to-r after:from-border-strong/30 after:to-transparent";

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

/** Horizontal alignment of a column's header, cells and footer cells. "end" is for numbers and amounts. */
export type DataTableAlign = "start" | "end";

/** Viewport breakpoint below which a column is left out (Tailwind's sm 640px, md 768px, lg 1024px). */
export type DataTableBreakpoint = "sm" | "md" | "lg";
/** Kit size-scale steps offered for column widths (`size-step-24` is 6rem). */
export type DataTableSizeStep = 8 | 10 | 12 | 14 | 16 | 20 | 24 | 28 | 32 | 36 | 40 | 44 | 48 | 52 | 56 | 60 | 64 | 72 | 80 | 96 | 120 | 128 | 136 | 144 | 160 | 192;
/** A column width: a Kit size-scale step or a fraction of the table width. */
export type DataTableColumnWidth = `size-step-${DataTableSizeStep}` | "1/2" | "1/3" | "2/3" | "1/4" | "3/4" | "1/5" | "2/5" | "3/5" | "1/6" | "5/6" | "1/12";
/** Sizing a column def can carry in `meta`; read by DataTable for the header, cells and loading skeletons. */
export interface DataTableColumnMeta {
  /**
   * Fixed column width. When any column sets it the table switches to a fixed layout
   * (`table-layout: fixed`), so the widths hold across pages, sorting and the loading skeleton;
   * columns without a width share the rest. Long content in a sized column truncates or wraps.
   */
  width?: DataTableColumnWidth;
  /** Minimum column width (auto layout only: ignored once any column sets `width`). */
  minWidth?: DataTableColumnWidth;
  /** Pin while the table scrolls sideways: `start` or `end` (logical, mirrors in RTL); offsets are measured. */
  pin?: "start" | "end";
  /** Business-column preset (set by `helper.money`, `helper.date`, …). */
  kind?: DataTableColumnKind;
  /** Alignment; `columnAlign` wins. @default "start" ("end" for money and number) */
  align?: DataTableAlign;
  /** Monospaced digits for identifiers. */
  mono?: boolean;
  /** 1 always shown; 2, 3, 4 leave the grid below `sm`, `md`, `lg` (as `columnHideBelow`, which wins). */
  priority?: DataTablePriority;
}

declare module "@tanstack/react-table" {
  interface ColumnMeta<in out TFeatures extends TableFeatures, in out TData extends RowData, TValue extends CellData = CellData> extends DataTableColumnMeta {}
}

/** CSS length for a column width token. */
function columnWidthCss(width: DataTableColumnWidth | undefined): string | undefined {
  if (!width) return undefined;
  if (!width.includes("/")) return `var(--${width})`;
  const [numerator, denominator] = width.split("/").map(Number);
  return `${Number(((numerator! * 100) / denominator!).toFixed(4))}%`;
}

const BREAKPOINT_QUERIES: Record<DataTableBreakpoint, string> = {
  sm: "(min-width: 640px)",
  md: "(min-width: 768px)",
  lg: "(min-width: 1024px)",
};

/**
 * Column helper typed to Kit DataTable features — use for `columns` defs. Besides TanStack's `accessor`,
 * `display`, `group` and `columns` it has the business-column presets `money`, `number`, `date`,
 * `identifier`, `stack`, `status` and `actions`, which align, keep from wrapping and size their column.
 */
export function createDataTableColumnHelper<TData extends RowData>() {
  return withColumnPresets<TData>(createColumnHelper<DataTableFeatures, TData>());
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
  /** `elevated`: one raised object with a quiet header, hairline rows, selection accent and hover-revealed actions. @default "default" */
  appearance?: "default" | "elevated";
  /** Add room for multi-line data and embedded meters. @default "compact" ("comfortable" with `appearance="elevated"`) */
  density?: "compact" | "comfortable";
  /** Compatibility marker for alternating rows; no background tint is applied so every body row stays on the page surface. @default false */
  striped?: boolean;
  /** Pin the first data column and any selection column during horizontal scroll. */
  stickyFirstColumn?: boolean;
  /** Pin the header: `true` in the table's own scroll area (`maxHeight`/`height`), `"page"` to the page at `stickyOffset` (the table then clips sideways). @default false (true with `maxHeight`, `height` or elevated) */
  stickyHeader?: boolean | "page";
  /** Top offset of a `stickyHeader="page"` header, e.g. `var(--header-height)`. */
  stickyOffset?: `${number}rem` | `var(--${string})`;
  /** Fixed scroll-area height; like `maxHeight`, turns on `stickyHeader` and `stickyFooter`. */
  height?: DataTableMaxHeight;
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
   * Phone mode per column id (columns made with `priority` or `meta.hideBelow` need no entry here): leave the column out of the grid (header, cells, loading
   * skeletons) while the viewport is narrower than the breakpoint, e.g.
   * `{ carrier: "sm", createdAt: "md" }`. Keep the first column and the record's name visible.
   * Footer cells are clamped to the visible columns. Before hydration (server render) the
   * viewport is treated as narrow, so hidden-below columns appear after mount.
   */
  columnHideBelow?: Readonly<Partial<Record<string, DataTableBreakpoint>>>;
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
  /** Empty placeholder when `data` is empty. */
  emptyState?: ReactNode;
  /**
   * Replace data with matching placeholder rows while content loads. The skeleton cells follow the
   * loaded table's column widths (`firstColumnWidth`, column `meta.width` / `meta.minWidth`, `columnHideBelow`); the `footer`
   * row (as skeletons) and the pagination stay rendered, inert, so nothing jumps when the data arrives.
   * Keep passing the last known `total` while loading so the page controls keep their size.
   */
  loading?: boolean;
  /** Placeholder row count while loading. @default 5 */
  loadingRows?: number;
  /** Activate a record through React Aria pointer/keyboard row actions. */
  onRowAction?: (row: TData) => void;
  /** Row press with modifier keys and its DOM row. Prefer onRowAction when no event is needed. */
  onRowPress?: (row: TData, event: DataTableRowPressEvent) => void;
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

function selectionToRowState(selection: Selection, dataIds: string[], keyFor: (id: string) => string): RowSelectionState {
  if (selection === "all") return Object.fromEntries(dataIds.map((id) => [id, true]));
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
  if (covered > columnCount) {
    // Columns hidden by `columnHideBelow`: shrink spans from the end so the row still covers exactly the visible columns.
    let remaining = columnCount;
    return cells.flatMap((cell) => {
      if (remaining <= 0) return [];
      const span = Math.min(cell.colSpan ?? 1, remaining);
      remaining -= span;
      return [{ ...cell, colSpan: span === 1 && cell.colSpan === undefined ? undefined : span }];
    });
  }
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
  /** The column a one-column cell sits in, so it can follow that column's `meta.pin`. */
  columnId?: string;
}

/**
 * Lays out the footer row: an explicit `align` wins, else the first covered column's. With
 * `pinFirstColumns`, cells starting in the selection or first data column stay pinned like the body
 * cells (left 0, or the selection width), and one spanning cell may cover both. A cell that spans past
 * the pinned columns is not pinned.
 */
function footerLayout(cells: readonly DataTableFooterCell[], columnIds: readonly (string | undefined)[], columnAlign: Partial<Record<string, DataTableAlign>>, pinFirstColumns: boolean, selectable: boolean): FooterCellLayout[] {
  const firstDataColumn = selectable ? 1 : 0;
  let start = 0;
  return footerCells(cells, columnIds.length).map((cell) => {
    const columnId = columnIds[start];
    const span = cell.colSpan ?? 1;
    const align = cell.align ?? (columnId === undefined ? undefined : columnAlign?.[columnId]) ?? "start";
    // A cell that reaches past the pinned columns would drag unpinned columns over the scroll area: leave it unpinned.
    const pinned = pinFirstColumns && start <= firstDataColumn && start + span <= firstDataColumn + 1;
    const layout = { cell, align, insetInlineStart: pinned ? (start === 0 ? 0 : selectionWidth) : undefined, edgeOfPinnedColumns: pinned && start + span > firstDataColumn, columnId: span === 1 ? columnId : undefined };
    start += span;
    return layout;
  });
}

const endAlignClassName = "text-end tabular-nums";

/** A placeholder cell that matches the rhythm of the cell it stands in for. */
function LoadingCell({ kind, end, fixed }: { kind?: DataTableColumnKind; end: boolean; fixed: boolean }) {
  if (kind === "stack") {
    return (
      <div className="flex items-center gap-3">
        <Skeleton className="size-(--size-step-8) shrink-0 rounded-pill" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <Skeleton className="h-(--size-step-3-5) w-2/3" />
          <Skeleton className="h-(--size-step-3) w-1/3" />
        </div>
      </div>
    );
  }
  if (kind === "status") return <Skeleton className="h-(--size-step-5) w-(--size-step-16) rounded-pill" />;
  if (kind === "actions") return <div className="flex justify-end"><Skeleton className="size-(--size-step-7)" /></div>;
  return <Skeleton className={cn("h-(--size-step-3-5) w-full", !fixed && "min-w-(--size-step-16)", end && "inline-block w-2/3")} />;
}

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
  appearance = "default",
  density: densityProp,
  striped = false,
  stickyFirstColumn = false,
  stickyHeader: stickyHeaderProp,
  stickyOffset,
  height,
  stickyBottomRowId,
  stickyFooter: stickyFooterProp,
  columnAlign,
  columnHideBelow,
  maxHeight,
  scrollClassName,
  firstColumnWidth,
  emptyState,
  loading = false,
  loadingRows = 5,
  onRowAction,
  onRowPress,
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
  const [scrolledY, setScrolledY] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const headerCells = useRef(new Map<string, HTMLElement>());
  const [widths, setWidths] = useState<Record<string, number>>({});
  const [edges, setEdges] = useState({ start: false, end: false });
  const [headerHeight, setHeaderHeight] = useState(0);
  // React Aria renders the real header cells after the first commit, so a cell that appears (or is replaced) asks for a re-measure.
  const [measureTick, setMeasureTick] = useState(0);
  const headerRefs = useRef(new Map<string, (element: HTMLElement | null) => void>());
  const registerHeader = useCallback((id: string) => {
    let register = headerRefs.current.get(id);
    if (!register) {
      register = (element: HTMLElement | null) => {
        const previous = headerCells.current.get(id);
        if (element) headerCells.current.set(id, element);
        else headerCells.current.delete(id);
        if ((element ?? undefined) !== previous && element) setMeasureTick((tick) => tick + 1);
      };
      headerRefs.current.set(id, register);
    }
    return register;
  }, []);
  const elevated = appearance === "elevated";
  const density = densityProp ?? (elevated ? "comfortable" : "compact");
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
  const fromSm = useMediaQuery(BREAKPOINT_QUERIES.sm);
  const fromMd = useMediaQuery(BREAKPOINT_QUERIES.md);
  const fromLg = useMediaQuery(BREAKPOINT_QUERIES.lg);
  const reached: Record<DataTableBreakpoint, boolean> = { sm: fromSm, md: fromMd, lg: fromLg };
  const allHeaders = table.getHeaderGroups()[0]?.headers ?? [];
  const metaById = (id: string) => allHeaders.find((header) => header.column.id === id)?.column.columnDef.meta;
  // The table prop wins over a column's own `hideBelow`, which wins over its `priority`.
  const isColumnVisible = (id: string) => {
    const breakpoint = columnHideBelow?.[id] ?? breakpointOf(metaById(id));
    return breakpoint === undefined || reached[breakpoint];
  };
  const visibleHeaders = allHeaders.filter((header) => isColumnVisible(header.column.id));
  const headerGroup = { headers: visibleHeaders.length ? visibleHeaders : allHeaders.slice(0, 1) };
  const visibleColumnIds = new Set(headerGroup.headers.map((header) => header.column.id));
  const columnIds = [...(selectable ? [undefined] : []), ...headerGroup.headers.map((header) => header.column.id)];
  const metaOf = metaById;
  // The table-level prop wins over a column's own alignment.
  const alignment: Partial<Record<string, DataTableAlign>> = Object.fromEntries(headerGroup.headers.map((header) => [header.column.id, columnAlign?.[header.column.id] ?? alignOf(metaOf(header.column.id))]));
  const cellStick = elevated ? elevatedStickyCellClassName : stickyCellClassName;
  const padX = elevated ? "px-4" : "px-3";
  const fixedLayout = allHeaders.some((header) => header.column.columnDef.meta?.width);
  const firstColumnMeta = headerGroup.headers[0]?.column.columnDef.meta;
  const width = firstColumnWidth ?? columnWidthCss(firstColumnMeta?.width) ?? (stickyFirstColumn ? "14rem" : undefined);
  const firstColumnStyle = {
    insetInlineStart: stickyFirstColumn ? (selectable ? selectionWidth : 0) : undefined,
    width,
    minWidth: width,
    maxWidth: width,
  };
  /** One sizing rule for the header, the loaded cells and the loading skeletons of a column. */
  const columnStyle = (id: string, index: number): CSSProperties | undefined => {
    const minWidth = fixedLayout ? undefined : columnWidthCss(metaOf(id)?.minWidth);
    if (index === 0) return minWidth && !width ? { ...firstColumnStyle, minWidth } : firstColumnStyle;
    const fixed = columnWidthCss(metaOf(id)?.width);
    if (fixed) return { width: fixed, minWidth: fixed, maxWidth: fixed };
    return minWidth ? { minWidth } : undefined;
  };
  const hasFixedWidth = (id: string, index: number) => Boolean(index === 0 ? width : metaOf(id)?.width) || (!fixedLayout && Boolean(metaOf(id)?.minWidth));
  const bounded = maxHeight !== undefined || height !== undefined;
  const pageSticky = stickyHeaderProp === "page";
  const stickyHeader = pageSticky || (stickyHeaderProp ?? (bounded || elevated));
  const stickyFooter = stickyFooterProp ?? bounded;
  const headerTop = pageSticky ? stickyOffset : undefined;
  /** One z for every header cell: above body cells and pinned bodies, pinned header cells above both. */
  const zHeader = (pinned: boolean) => (stickyHeader ? (pinned ? "z-sticky-corner" : "z-sticky-header") : pinned ? "z-sticky" : undefined);
  const metaPin = (id: string) => metaOf(id)?.pin;
  const selectionPinned = selectable && (stickyFirstColumn || headerGroup.headers.some((header) => metaPin(header.column.id) === "start"));
  const pinColumns: PinColumn[] = [
    ...(selectionPinned ? [{ id: SELECTION_ID, width: widths[SELECTION_ID] ?? 40, pin: "start" as const }] : []),
    ...headerGroup.headers.map((header, index): PinColumn => ({
      id: header.column.id,
      width: widths[header.column.id] ?? 0,
      pin: metaPin(header.column.id) ?? (stickyFirstColumn && index === 0 ? "start" : undefined),
    })),
  ];
  const pins = pinPlacements(pinColumns);
  const totals = pinnedTotals(pinColumns);
  /** Logical inset of a column pinned with `meta.pin` (the first column of `stickyFirstColumn` keeps its own). */
  const pinStyle = (id: string): CSSProperties | undefined => {
    const placement = metaPin(id) ? pins[id] : undefined;
    return placement ? (placement.side === "start" ? { insetInlineStart: placement.offset } : { insetInlineEnd: placement.offset }) : undefined;
  };
  const pinClass = (id: string, part: "header" | "cell") => {
    const placement = metaPin(id) ? pins[id] : undefined;
    if (!placement) return undefined;
    return cn(part === "header" ? "sticky" : cellStick, placement.edge && edges[placement.side] && pinEdgeClassName[placement.side]);
  };
  const footerRow = footer ? footerLayout(footer, columnIds, alignment, stickyFooter && stickyFirstColumn, selectable) : null;
  const headerSurface = elevated
    // A pinned header is opaque (one surface tier, nothing bleeds through); otherwise it is just the card.
    ? cn(elevatedTableStyle.header, stickyHeader ? surfaceTier.raised : "bg-transparent", stickyHeader && scrolledY && "border-border-strong")
    : cn(tableStyle.header, stickyHeader && scrolledY && "border-border-strong");
  // Elevation under a pinned header, only while the body scrolls beneath it.
  const headerElevation = stickyHeader && scrolledY ? headerElevationClassName : undefined;
  const pinnedKey = pinColumns.map((column) => `${column.id}:${column.pin ?? ""}`).join("|");

  // Measure every header cell (pinned offsets come from real widths) and keep the measurements current.
  useLayoutEffect(() => {
    const measure = () => {
      const next: Record<string, number> = {};
      for (const [id, element] of headerCells.current) next[id] = Math.round(element.getBoundingClientRect().width * 2) / 2;
      setWidths((previous) => {
        const keys = Object.keys(next);
        return keys.length === Object.keys(previous).length && keys.every((key) => previous[key] === next[key]) ? previous : next;
      });
      const header = headerCells.current.values().next().value as HTMLElement | undefined;
      setHeaderHeight((previous) => { const next = Math.round(header?.getBoundingClientRect().height ?? 0); return previous === next ? previous : next; });
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    for (const element of headerCells.current.values()) observer.observe(element);
    return () => observer.disconnect();
  }, [pinnedKey, loading, columns, density, appearance, measureTick]);

  // Edge shadows of pinned columns follow the horizontal scroll position (and the table's own size).
  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const update = () => setEdges((previous) => {
      const next = scrollEdges(element);
      return previous.start === next.start && previous.end === next.end ? previous : next;
    });
    update();
    element.addEventListener("scroll", update, { passive: true });
    if (typeof ResizeObserver === "undefined") return () => element.removeEventListener("scroll", update);
    const observer = new ResizeObserver(update);
    observer.observe(element);
    const table = element.firstElementChild?.nextElementSibling;
    if (table) observer.observe(table);
    return () => { element.removeEventListener("scroll", update); observer.disconnect(); };
  }, [pinnedKey, widths]);

  // The header's elevation: an IntersectionObserver sentinel at the top of the content says when the body has scrolled under it.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!stickyHeader || !sentinel || typeof IntersectionObserver === "undefined") return;
    const topPx = pageSticky ? Math.round(parseFloat(getComputedStyle(headerCells.current.values().next().value ?? sentinel).top) || 0) : 0;
    const observer = new IntersectionObserver(([entry]) => setScrolledY(entry ? !entry.isIntersecting : false), {
      root: pageSticky ? null : scrollRef.current,
      rootMargin: `${-topPx}px 0px 0px 0px`,
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [stickyHeader, pageSticky, stickyOffset, loading]);

  // Pinned columns that take most of the scroll area leave no room for the rest: say so while developing.
  useEffect(() => {
    const element = scrollRef.current;
    if (!isDevelopment() || !element) return;
    if (pinnedShareExceeded(totals, element.clientWidth)) console.warn(`DataTable "${ariaLabel}": pinned columns take ${Math.round(totals.start + totals.end)}px of a ${element.clientWidth}px table (over 60%). Pin fewer or narrower columns; the rest cannot scroll into view.`);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- measured widths are the trigger
  }, [totals.start, totals.end]);

  return (
    <DataTableAppearanceContext.Provider value={appearance}>
    <div data-slot="data-table" data-appearance={appearance} data-density={density} aria-busy={loading || undefined} className={cn("flex min-w-0 flex-col gap-3", className)}>
      {loading ? <span role="status" className="sr-only">{t("Loading {label}", { label: ariaLabel })}</span> : null}
      <div
        ref={scrollRef}
        data-slot="data-table-scroll"
        data-sticky-header={stickyHeader ? (pageSticky ? "page" : "own") : undefined}
        style={{
          ...(maxHeight ? { maxHeight } : null),
          ...(height ? { height } : null),
          // Focused cells scroll into view clear of the pinned columns and the pinned header.
          ...(totals.start || totals.end ? { scrollPaddingInlineStart: totals.start, scrollPaddingInlineEnd: totals.end } : null),
          ...(stickyHeader && !pageSticky && headerHeight ? { scrollPaddingBlockStart: headerHeight } : null),
        }}
        onScroll={(event) => {
          setScrolled(event.currentTarget.scrollLeft > 0);
          // Without IntersectionObserver the scroll position says when the header is over the body.
          if (typeof IntersectionObserver === "undefined") setScrolledY(event.currentTarget.scrollTop > 0);
        }}
        className={cn("isolate rounded-card border border-border scrollbar-subtle", pageSticky ? "overflow-x-clip" : "overflow-auto", elevated && elevatedTableStyle.frame, scrollClassName)}
      >
        <div ref={sentinelRef} aria-hidden data-slot="data-table-sentinel" className="h-0" />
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
                    data.map((row) => row.id),
                    rowKey,
                  );
                  changeSelection(next);
                }
              : undefined
          }
          data-layout={fixedLayout ? "fixed" : undefined}
          className={cn("w-full border-separate border-spacing-0 text-body", elevated ? "bg-transparent" : "bg-background", fixedLayout && "table-fixed")}
        >
          <TableHeader className={elevated ? elevatedTableStyle.header : tableStyle.header}>
            {selectable ? (
              <Column
                ref={registerHeader(SELECTION_ID)}
                style={{ ...selectionStyle, ...(selectionPinned ? { insetInlineStart: 0 } : null), top: headerTop }}
                className={cn("h-row w-(--size-step-10) border-b border-border px-2", headerSurface, elevated && elevatedTableStyle.accentEdgeHeader, selectionPinned && "sticky start-0", stickyHeader && "sticky top-0", zHeader(selectionPinned), headerElevation)}
              >
                <AriaCheckbox slot="selection" isDisabled={loading} className="flex items-center justify-center">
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
              const canSort = !loading && header.column.getCanSort();
              const sorted = header.column.getIsSorted();
              const end = alignment[header.column.id] === "end";
              const meta = metaOf(header.column.id);
              return (
                <Column
                  key={header.id}
                  id={columnKey(header.id)}
                  isRowHeader={index === 0}
                  allowsSorting={canSort}
                  ref={registerHeader(header.column.id)}
                  style={{ ...columnStyle(header.column.id, index), ...pinStyle(header.column.id), top: headerTop }}
                  data-sticky-shadow={(index === 0 && showShadow) || undefined}
                  data-kind={meta?.kind}
                  data-pin={metaPin(header.column.id)}
                  className={cn(
                    "h-row border-b border-border text-start whitespace-nowrap", padX, headerSurface, headerElevation,
                    elevated && !selectable && index === 0 && elevatedTableStyle.accentEdgeHeader,
                    end && "text-end",
                    columnClassName(meta, "header"),
                    (index === 0 && stickyFirstColumn) && "sticky",
                    pinClass(header.column.id, "header"),
                    stickyHeader && "sticky top-0",
                    zHeader(Boolean(metaPin(header.column.id)) || (index === 0 && stickyFirstColumn)),
                    index === 0 && showShadow && stickyShadowClassName,
                  )}
                >
                  {header.isPlaceholder ? null : canSort ? (
                    <AriaButton
                      type="button"
                      slot={null}
                      className={cn("group/sort cursor-pointer items-center gap-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/35", elevated && end ? "flex" : "inline-flex", end && "flex-row-reverse")}
                      onPress={(event) => header.column.toggleSorting(undefined, event.shiftKey)}
                    >
                      <table.FlexRender header={header} />
                      {sorted === "asc" ? (
                        <ChevronUp className="size-(--size-step-3-5)" aria-hidden />
                      ) : sorted === "desc" ? (
                        <ChevronDown className="size-(--size-step-3-5)" aria-hidden />
                      ) : (
                        <ChevronsUpDown className={cn("size-(--size-step-3-5) text-foreground-quaternary", elevated && "opacity-0 transition-opacity duration-(--duration-fast) group-hover/sort:opacity-100 group-focus-within/sort:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none")} aria-hidden />
                      )}
                    </AriaButton>
                  ) : (
                    <table.FlexRender header={header} />
                  )}
                </Column>
              );
            })}
          </TableHeader>
          <TableBody renderEmptyState={() => <div data-slot="data-table-empty" className={cn("p-6", elevated && "flex flex-col items-center px-6 py-12 text-center text-body text-foreground-tertiary")}>{emptyState ?? "No rows"}</div>}>
            {loading ? Array.from({ length: Math.max(1, Math.floor(loadingRows)) }, (_, index) => <Row key={`loading-${index}`} id={`loading-${index}`} data-slot="data-table-loading-row" className={rowHeight} textValue={t("Loading")} isDisabled>
              {selectable ? <Cell style={{ ...selectionStyle, ...(selectionPinned ? { insetInlineStart: 0 } : null) }} className={cn("w-(--size-step-10) border-b border-border-subtle px-2", elevated && elevatedTableStyle.accentEdgeHeader, selectionPinned && cellStick)}><Skeleton className="size-(--size-step-4)" /></Cell> : null}
              {headerGroup?.headers.map((header, cellIndex) => {
                const end = alignment[header.column.id] === "end";
                const fixed = hasFixedWidth(header.column.id, cellIndex);
                const meta = metaOf(header.column.id);
                return <Cell key={header.id} data-column={header.column.id} style={{ ...columnStyle(header.column.id, cellIndex), ...pinStyle(header.column.id) }} className={cn("border-b border-border-subtle", padX, end && "text-end", elevated && !selectable && cellIndex === 0 && elevatedTableStyle.accentEdgeHeader, cellIndex === 0 && stickyFirstColumn && cellStick, pinClass(header.column.id, "cell"), columnClassName(meta, "cell"))}><LoadingCell kind={meta?.kind} end={end} fixed={fixed} /></Cell>;
              })}
            </Row>) : rows.flatMap((row, rowIndex) => {
              const groupHeader = renderGroupHeader?.(row.original, rows[rowIndex - 1]?.original);
              const details = renderRowDetails?.(row.original);
              const columnCount = (headerGroup?.headers.length ?? 0) + (selectable ? 1 : 0);
              const disabled = isRowDisabled?.(row.original) ?? false;
              const stickyBottom = row.original.id === stickyBottomRowId;
              return [
              groupHeader != null && groupHeader !== false ? <Row key={`${auxiliaryRowPrefix}-group-${row.id}`} id={`${auxiliaryRowPrefix}-group-${row.id}`} data-slot="data-table-group" isDisabled>
                <Cell colSpan={columnCount} className={cn("border-b border-border py-2", padX, elevated ? elevatedTableStyle.groupHeader : tableStyle.groupHeader)}>{groupHeader}</Cell>
              </Row> : null,
              <Row
                {...rowDataAttributes?.(row.original)}
                key={row.id}
                id={rowKey(row.id)}
                isDisabled={disabled}
                data-striped={(striped && rowIndex % 2 === 1) || undefined}
                // A row that activates a record switches the open Peek/RecordDrawer instead of dismissing it.
                data-peek-switch={(!disabled && (onRowAction || onRowPress)) ? "" : undefined}
                onAction={onRowPress && !disabled ? () => undefined : undefined}
                onPress={onRowPress && !disabled ? (event) => onRowPress(row.original, Object.assign(event, { currentTarget: event.target as HTMLTableRowElement })) : undefined}
                className={cn(
                  "group/row", rowHeight, elevated ? "bg-transparent" : tableStyle.row,
                  "outline-none transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none",
                  rowState,
                  elevated && elevatedTableStyle.rowFocus,
                  elevated && !footerRow && "[&:last-child>td]:border-b-0",
                  !disabled && (onRowAction || onRowPress) && "cursor-pointer",
                )}
              >
                {selectable ? (
                  <Cell style={{ ...selectionStyle, ...(selectionPinned ? { insetInlineStart: 0 } : null) }} className={cn("w-(--size-step-10) border-b border-border-subtle px-2", elevated && elevatedTableStyle.accentEdge, selectionPinned && cellStick, stickyBottom && "sticky bottom-0 z-sticky bg-background", selectionPinned && stickyBottom && "z-sticky-corner")}>
                    <AriaCheckbox slot="selection" className="flex items-center justify-center" aria-label={t("Select {row}", { row: row.id })}>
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
                {row.getAllCells().filter((cell) => visibleColumnIds.has(cell.column.id)).map((cell, index) => {
                  const value = cell.getValue();
                  const truncate = index === 0 && Boolean(width);
                  const meta = metaOf(cell.column.id);
                  return (
                    <Cell
                      key={cell.id}
                      style={{ ...columnStyle(cell.column.id, index), ...pinStyle(cell.column.id) }}
                      data-sticky-shadow={(index === 0 && showShadow) || undefined}
                      data-kind={meta?.kind}
                      data-pin={metaPin(cell.column.id)}
                      className={cn(
                        "border-b border-border-subtle text-foreground", padX,
                        alignment[cell.column.id] === "end" && endAlignClassName,
                        elevated && !selectable && index === 0 && elevatedTableStyle.accentEdge,
                        stickyFirstColumn && "whitespace-nowrap",
                        columnClassName(meta, "cell"),
                        index === 0 && stickyFirstColumn && cellStick,
                        pinClass(cell.column.id, "cell"),
                        index === 0 && showShadow && stickyShadowClassName,
                        stickyBottom && "sticky bottom-0 z-sticky bg-background",
                        (index === 0 && stickyFirstColumn || metaPin(cell.column.id)) && stickyBottom && "z-sticky-corner",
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
              </Row>,
              details != null && details !== false ? <Row key={`${auxiliaryRowPrefix}-details-${row.id}`} id={`${auxiliaryRowPrefix}-details-${row.id}`} data-slot="data-table-details" isDisabled>
                <Cell colSpan={columnCount} className={cn("border-b border-border-subtle p-4 text-body text-foreground", elevated ? "bg-transparent" : tableStyle.row)}>{details}</Cell>
              </Row> : null,
              ];
            })}
          </TableBody>
          {footerRow ? <TableFooter data-slot="data-table-footer">
            <Row {...footerDataAttributes} id={`${auxiliaryRowPrefix}-footer`} isDisabled>
              {footerRow.map(({ cell, align, insetInlineStart, edgeOfPinnedColumns, columnId }, index) => <Cell
                key={`footer-${index}`}
                colSpan={cell.colSpan}
                style={{ ...(insetInlineStart === undefined ? null : { insetInlineStart }), ...(columnId ? pinStyle(columnId) : null) }}
                data-sticky-shadow={(edgeOfPinnedColumns && showShadow) || undefined}
                className={cn(
                  "border-t border-border py-2", padX, elevated ? cn(elevatedTableStyle.footer, stickyFooter && surfaceTier.raised) : tableStyle.footer,
                  align === "end" && endAlignClassName,
                  stickyFooter && "sticky bottom-0 z-sticky",
                  insetInlineStart !== undefined && "z-sticky-corner",
                  // A footer cell over a `meta.pin` column pins with it, above the scrolling cells and under the header.
                  columnId && metaPin(columnId) && ["sticky z-sticky-corner", pins[columnId]?.edge && edges[pins[columnId]!.side] && pinEdgeClassName[pins[columnId]!.side]],
                  edgeOfPinnedColumns && showShadow && stickyShadowClassName,
                )}
              >{loading ? <Skeleton className={cn("h-(--size-step-3-5) w-full", align === "end" && "inline-block w-2/3")} /> : cell.content}</Cell>)}
            </Row>
          </TableFooter> : null}
        </Table>
      </div>
      {!hidePagination ? <Pagination
        total={totalRows}
        page={currentPagination.pageIndex + 1}
        pageSize={effectivePageSize}
        pageSizeOptions={pageSizeOptions}
        itemLabel={itemLabel}
        selectedCount={selectedCount}
        onClearSelection={() => changeSelection({})}
        onPaginationChange={({ page, pageSize: nextSize }) => changePagination({ pageIndex: page - 1, pageSize: nextSize })}
        inert={loading || undefined}
        data-loading={loading || undefined}
        className="px-3"
      /> : null}
    </div>
    </DataTableAppearanceContext.Provider>
  );
}

export type { ColumnDef, PaginationState, RowSelectionState, SortingState };

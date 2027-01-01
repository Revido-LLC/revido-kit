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
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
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
  useLocale,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { cachedCollator } from "../../lib/intl-formatters";
import { touchTarget, touchTargetCell } from "../../lib/control-styles";
import { tableFrame, rowState, tableStyle } from "../../lib/surface-styles";
import { sameView } from "../../lib/view-control";
import { rootRem } from "../../lib/root-rem";
import { useResizeObserver } from "../../lib/use-resize-observer";
import { Checkbox, checkboxBoxClassName, CheckboxIndicator } from "../checkbox/checkbox";
import { Pagination } from "../pagination/pagination";
import { Skeleton } from "../skeleton/skeleton";
import { SortMenu, type SortValue } from "../sort-menu/sort-menu";

const selectionWidth = "2.5rem";
// The opaque base blocks scrolled content; the overlay preserves translucent row states.
// Hover is added only for interactive rows, so disabled/static rows never tint.
const stickyCellClassName =
// position-exception: sticky cell state and scroll fade overlay table cells
"sticky isolate z-sticky bg-background-raised before:pointer-events-none before:absolute before:inset-0 before:-z-raised group-focus-visible/row:before:bg-background-hover group-selected/row:before:bg-background-selected";
const stickyCellHoverClassName = "group-hover/row:before:bg-background-hover";
const stickyShadowClassName =
// position-exception: sticky cell state and scroll fade overlay table cells
"after:pointer-events-none after:absolute after:inset-y-0 after:-end-2 after:w-(--size-step-2) after:bg-linear-to-r rtl:after:bg-linear-to-l after:from-border-strong/30 after:to-transparent";

/** Rem. Narrower than this a table with more than two columns stacks its rows. Matches the `stacked:` variant. */
const STACK_BELOW = 32;
const STACK_FROM_COLUMNS = 3;
const UNSORTED: SortValue = { field: "", direction: "asc" };
/**
 * A stacked row reads like a line in a list: the title with the `end` values beside it, then the other values in one
 * wrapping line. The row's own `::after` breaks between the two. Every cell gives up its column width and border.
 */
const stackedRow =
// position-exception: the checkbox and the fill of a row are placed against the row itself
"stacked:relative stacked:flex stacked:h-auto stacked:flex-wrap stacked:items-start stacked:gap-x-1.5 stacked:gap-y-0.5 stacked:border-b stacked:border-border-subtle stacked:px-4 stacked:py-3 stacked:last:border-b-0 stacked:after:order-3 stacked:after:basis-full stacked:after:content-['']";
const stackedCell = "stacked:block stacked:h-auto stacked:w-auto! stacked:min-w-0! stacked:max-w-none! stacked:border-0 stacked:p-0 stacked:text-start stacked:whitespace-normal stacked:wrap-anywhere";
/** The name of the column before a value. It is CSS content with empty alternative text: the grid already names each column. */
const stackedLabel = "stacked:data-label:before:pe-1 stacked:data-label:before:font-normal stacked:data-label:before:text-foreground-tertiary stacked:data-label:before:content-[attr(data-label)_/_'']";
/** What a cell holds, as one box: a block such as a badge row or an avatar with a name stays on the line of its label and its dot. */
const stackedValue = "contents stacked:block stacked:min-w-0";
/** A value with nothing to see, such as an element without text, which `:empty` does not know: `StackedValue` marks it. */
const stackedEmpty = "stacked:has-[>[data-slot=data-table-value]:is(:empty,[data-empty])]:hidden";
/** A dot after each value that another one follows. */
const stackedMeta = cn("stacked:order-4 stacked:font-normal stacked:flex stacked:items-baseline stacked:leading-5 stacked:[&>*>*]:align-top stacked:text-foreground-tertiary stacked:[&:has(~[data-narrow=meta]>:not(:empty,[data-empty]))]:after:self-end stacked:[&:has(~[data-narrow=meta]>:not(:empty,[data-empty]))]:after:ps-1.5 stacked:[&:has(~[data-narrow=meta]>:not(:empty,[data-empty]))]:after:text-foreground-quaternary stacked:[&:has(~[data-narrow=meta]>:not(:empty,[data-empty]))]:after:content-['·'_/_'']", stackedEmpty);
const stackedTitle = "stacked:order-1 stacked:flex-1 stacked:basis-1/2 stacked:leading-6 stacked:font-medium stacked:text-foreground stacked:[&_[data-slot=link]]:text-foreground";
/** An icon, a checkbox or an expand button in a column before the title stands before it here too. */
const stackedLead = cn("stacked:order-0 stacked:flex stacked:min-h-(--size-step-6) stacked:shrink-0 stacked:items-center stacked:leading-6", stackedEmpty);
/** The link of a title answers to a tap anywhere on its row. Other controls in the row stay above it. */
const stackedLink =
// position-exception: the tap area of the title link covers its row
"stacked:[&_[data-slot=link]:only-of-type]:after:absolute stacked:[&_[data-slot=link]:only-of-type]:after:inset-y-0 stacked:[&_[data-slot=link]:only-of-type]:after:inset-x-0 stacked:[&_[data-slot=link]:only-of-type]:after:content-[''] stacked:[&_[data-slot=link]:only-of-type:active]:after:bg-background-active";
const stackedControls =
// position-exception: controls beside the title lie above the tap area of its link
"stacked:[&_:is(a,button,label)]:relative stacked:[&_:is(a,button,label)]:z-raised";
const stackedEnd = cn("stacked:order-2 stacked:font-normal stacked:shrink-0 stacked:ps-3 stacked:leading-6 stacked:text-foreground-secondary stacked:tabular-nums", stackedEmpty);
/** A second value at the end closes the line under the title. */
const stackedEndBelow = cn("stacked:order-5 stacked:font-normal stacked:grow stacked:ps-3 stacked:text-end stacked:leading-5 stacked:text-foreground-secondary stacked:tabular-nums", stackedEmpty);
/**
 * The actions of a row stand beside the title, on its center line. Buttons with text that share that place with a value or
 * with each other would wrap between the title and the line under it, so they close the row instead.
 */
const stackedActions = "stacked:py-0! stacked:[&>[data-slot=data-table-value]]:flex stacked:[&>[data-slot=data-table-value]]:h-(--size-step-6) stacked:[&>[data-slot=data-table-value]]:items-center stacked:[&>[data-slot=data-table-value]]:justify-end stacked:has-[:is(a,button):not([data-size^=icon])~:is(a,button)]:order-5 stacked:has-[:is(a,button):not([data-size^=icon])~:is(a,button)]:grow";
const stackedActionsBesideValue = "stacked:has-[:is(a,button):not([data-size^=icon])]:order-5 stacked:has-[:is(a,button):not([data-size^=icon])]:grow";
/**
 * For cells that start at the top: the height of the first line, which is taller with a badge, avatar or button in it. The
 * space above a cell is half of what is left of the height of a row and its line of 1px, so the middle of every first line is where it is in a row of
 * one line.
 */
const FIRST_LINE = [
  "align-top [--cell-first-line:var(--size-step-5)]",
  "has-[>:is([data-slot=badge]:not([data-size=sm]),[data-slot=avatar][data-size=md],[data-slot=button][data-size=xs],[data-slot=button][data-size=icon-xs]):first-child,>:first-child>:is([data-slot=badge]:not([data-size=sm]),[data-slot=avatar][data-size=md],[data-slot=button][data-size=xs],[data-slot=button][data-size=icon-xs]):first-child,>:first-child>:first-child>:is([data-slot=badge]:not([data-size=sm]),[data-slot=avatar][data-size=md],[data-slot=button][data-size=xs],[data-slot=button][data-size=icon-xs]):first-child]:[--cell-first-line:var(--size-step-6)]",
  "has-[>:is([data-slot=button][data-size=sm],[data-slot=button][data-size=icon-sm]):first-child,>:first-child>:is([data-slot=button][data-size=sm],[data-slot=button][data-size=icon-sm]):first-child,>:first-child>:first-child>:is([data-slot=button][data-size=sm],[data-slot=button][data-size=icon-sm]):first-child]:[--cell-first-line:var(--size-step-7)]",
  "has-[>:is([data-slot=avatar][data-size=lg],[data-slot=button][data-size=md],[data-slot=button][data-size=icon]):first-child,>:first-child>:is([data-slot=avatar][data-size=lg],[data-slot=button][data-size=md],[data-slot=button][data-size=icon]):first-child,>:first-child>:first-child>:is([data-slot=avatar][data-size=lg],[data-slot=button][data-size=md],[data-slot=button][data-size=icon]):first-child]:[--cell-first-line:var(--size-step-8)]",
].join(" ");
const stackedPlaces = { lead: cn(stackedLead, stackedControls), title: cn(stackedTitle, stackedLink), meta: cn(stackedMeta, stackedControls), end: cn(stackedEnd, stackedControls), endBelow: cn(stackedEndBelow, stackedControls), hidden: "stacked:hidden" } as const;
const stackedSelection =
// position-exception: the checkbox stands before the text, over the full height of its row
"stacked:absolute stacked:inset-y-0 stacked:start-0 stacked:z-raised stacked:w-(--size-step-11)! stacked:pt-4 stacked:ps-3.5! stacked:[&>*]:justify-start";

/**
 * Whether the id of a column says that it holds the actions of its row, by its last whole word: `actions`, `rowMenu`,
 * `row_actions`, and not `transactions`. Options are also things to choose from, so those are the ones of a row or
 * nothing else: `options`, `moreOptions`, and not `shippingOptions`.
 */
function isActionsId(id: string) {
  const words = id.replace(/(\p{Ll}|\p{N})(\p{Lu})/gu, "$1 $2").replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, "$1 $2").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const last = words.at(-1) ?? "", before = words.at(-2);
  return /^(?:actions?|menu)$/.test(last) || (last === "options" && (before === undefined || /^(?:row|record|item|more)$/.test(before)));
}
/** The id of a column with a checkbox an app draws itself. */
const SELECTION_ID = /^(?:select|selection|checkbox)$/i;

/** Reads the name a header shows when it is a component, for the places that repeat it: a stacked row and the sort menu. */
function HeaderName({ name, onName, children }: { name: string | undefined; onName: (name: string) => void; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const shown = ref.current?.textContent?.trim() ?? "";
    // Only a change is passed on: the table draws its headers again on every update.
    if (shown !== name) onName(shown);
  });
  return <span ref={ref} className="contents">{children}</span>;
}

/** What shows without any text. */
const DRAWN = "img,svg,video,canvas,input,button";

/** Whether a cell with elements but without text or a picture shows something all the same, such as a colored dot. Reads the layout. */
function hasSize(value: HTMLElement) {
  // Nothing has a size while the table itself is not on screen, so there only `:empty` counts.
  if (!value.parentElement || value.parentElement.getClientRects().length === 0) return true;
  return [...value.querySelectorAll("*")].some((element) => { const { width, height } = element.getBoundingClientRect(); return width > 0 && height > 0; });
}

/** Marks the values that show nothing. Everything is read before one is marked, so the page is laid out once however many there are. */
function markEmpty(values: Iterable<HTMLElement>): HTMLElement[] {
  const unsure: HTMLElement[] = [];
  for (const value of values) {
    // A marked cell is not drawn, so it has no size to read. `:empty` covers a cell without any element.
    value.removeAttribute("data-empty");
    if (value.firstElementChild && !value.textContent?.trim() && !value.querySelector(DRAWN)) unsure.push(value);
  }
  const empty = unsure.filter((value) => !hasSize(value));
  for (const value of empty) value.toggleAttribute("data-empty", true);
  return empty;
}

/**
 * Collects the values of a table that are drawn in one update and marks them together, before the browser paints. Only a
 * table that is narrow uses it: no other shows a dot.
 */
function createEmptyMarks() {
  const drawn = new Set<HTMLElement>();
  const marked = new Set<HTMLElement>();
  let observer: MutationObserver | undefined;
  const mark = (values: readonly HTMLElement[]) => {
    for (const value of values) marked.delete(value);
    for (const value of markEmpty(values)) marked.add(value);
    // A cell can load its value by itself, without a new render of the table.
    observer?.disconnect();
    if (!marked.size) return;
    observer ??= new MutationObserver((records) => {
      const changed = [...marked].filter((value) => records.some(({ target }) => value.contains(target)));
      if (changed.length) mark(changed);
    });
    for (const value of marked) observer.observe(value, { childList: true, subtree: true, characterData: true });
  };
  return {
    add(value: HTMLElement) {
      if (!drawn.size) queueMicrotask(() => { const values = [...drawn]; drawn.clear(); mark(values); });
      drawn.add(value);
    },
    remove(value: HTMLElement) { drawn.delete(value); marked.delete(value); },
  };
}

/** The value of a cell in a table that can stack. In a narrow one `marks` marks it when it shows nothing, so its row has no dot for it. */
function StackedValue({ marks, children }: { marks: ReturnType<typeof createEmptyMarks> | undefined; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (ref.current) marks?.add(ref.current); });
  useLayoutEffect(() => {
    const value = ref.current;
    return () => { if (value) marks?.remove(value); };
  }, [marks]);
  return <div ref={ref} data-slot="data-table-value" className={stackedValue}>{children}</div>;
}

/** On a Card the first and last column keep to the edge of the CardHeader above them. */
const cardEdge = (index: number, count: number, selectable: boolean) => cn(index === 0 && !selectable && "card-flush:ps-(--card-inset)", index === count - 1 && "card-flush:pe-(--card-inset)");

/** Text sorts as people read it: `apple` before `Zebra`, `Task 2` before `Task 10` and `é` beside `e`. An empty value (`null` or `undefined`) comes last. */
const compareValues = (locale: string) => (rowA: { getValue: (id: string) => unknown }, rowB: { getValue: (id: string) => unknown }, columnId: string) => {
  const [a, b] = [rowA.getValue(columnId), rowB.getValue(columnId)].map((value) => value instanceof Date ? value.getTime() : value ?? null) as [string, string];
  if (a === b) return 0;
  if (a === null || b === null) return a === null ? 1 : -1;
  return typeof a === "string" && typeof b === "string" ? cachedCollator(locale).compare(a, b) : a > b ? 1 : -1;
};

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

/**
 * Place of a value in a stacked row: `meta` in the line under the title, `labelled` there with the name of its column,
 * `end` beside the title (a second one closes the line under it), or `hidden`. `title` makes this column the title.
 */
export type DataTableNarrowPlace = "title" | "meta" | "labelled" | "end" | "hidden";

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
  /** Height of a row: `comfortable` is 48px, with room for a second line under the title; `compact` is 36px, for many rows of short values. @default "comfortable" */
  density?: "compact" | "comfortable";
  /**
   * Where the values of a row stand when one of them has several lines. `top` puts the first line of every cell, and the
   * checkbox, on one line; a row of one line looks the same as with `middle`.
   * @default "middle"
   */
  verticalAlign?: "middle" | "top";
  /** Compatibility marker for alternating rows; no background tint is applied so every body row stays on one surface. @default false */
  striped?: boolean;
  /**
   * What happens where the table is narrower than 32rem and has three or more columns, as on a phone. `stack` turns the
   * rows into a list without a frame: the first column is the title, the other values follow in one line, and a menu
   * above sorts them (`narrowColumns` says where each value goes). `scroll` keeps the columns and scrolls sideways, for
   * tables that are read across columns.
   * @default "stack", or "scroll" with `stickyFirstColumn`
   */
  narrowLayout?: "stack" | "scroll";
  /**
   * Where a value goes in a stacked row, per column id. By default the first column with a name is the title, and an icon
   * or expand button in a display column before it stays before it. Text follows the title on its own, an "end" aligned
   * number has the name of its column before it. Row actions (a last column without a header, or any display column with an
   * id such as `actions` or `menu`) stand beside the title; buttons with text close the row when there are several, or
   * when a value is at the `end`.
   * Use `end` for the one value people look for, such as an amount.
   *
   * The `title` column also names the row for screen readers, at every width and with either `narrowLayout`. When the
   * first column is a time, a date or a status, name the rows by another one: `narrowColumns={{ client: "title" }}`.
   */
  narrowColumns?: Readonly<Partial<Record<string, DataTableNarrowPlace>>>;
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
  /** Readable row name for the selection checkbox ("Select {row}"), such as an invoice number rather than a UUID; blank or omitted uses `id`. The row itself is named by its `title` column: see `narrowColumns`. */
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
  /** Index of the first column it covers, the selection column included. */
  start: number;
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
    const layout = { cell, align, start, insetInlineStart: pinned ? (start === 0 ? 0 : selectionWidth) : undefined, edgeOfPinnedColumns: pinned && start + span > firstDataColumn };
    start += span;
    return layout;
  });
}

const endAlignClassName = "text-end tabular-nums";
/** On touch the whole cell presses the checkbox: 44px would reach into the rows above and below. */
const selectionBox = `flex items-center justify-center ${touchTargetCell}`;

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
  density = "comfortable",
  striped = false,
  verticalAlign = "middle",
  stickyFirstColumn = false,
  narrowLayout = stickyFirstColumn ? "scroll" : "stack",
  narrowColumns,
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
  const rootRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState<boolean>();
  const [emptyMarks] = useState(createEmptyMarks);
  const [headerNames, setHeaderNames] = useState<Readonly<Record<string, string>>>({});
  useResizeObserver(rootRef, (root) => { if (root.clientWidth > 0) setNarrow(root.clientWidth < STACK_BELOW * rootRem()); }, [], { measuresFirst: true });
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
  // The row height is a minimum: a cell with two lines keeps this room above and below. An icon button is as high as one line may be.
  const cellSpace = density === "comfortable" ? "py-2 has-[[data-size^=icon]]:py-1" : "py-1 has-[[data-size^=icon]]:py-0.5";
  const cellPlace = verticalAlign === "middle" ? cellSpace : cn(FIRST_LINE, density === "comfortable" ? "py-[calc((var(--size-step-12)-1px-var(--cell-first-line))/2)]" : "py-[calc((var(--size-step-9)-1px-var(--cell-first-line))/2)]");
  const selectionPlace = verticalAlign === "top" && cn("align-top", density === "comfortable" ? "pt-[calc((var(--size-step-12)-1px-var(--size-step-4))/2)]" : "pt-[calc((var(--size-step-9)-1px-var(--size-step-4))/2)]");

  function changeSelection(next: RowSelectionState) {
    if (controlledSelection === undefined) setUncontrolledSelection(next);
    onRowSelectionChange?.(next);
  }

  function changePagination(next: PaginationState) {
    if (controlledPagination === undefined) setPagination(next);
    onPaginationChange?.(next);
  }

  const { locale } = useLocale();
  const defaultColumn = useMemo(() => ({ sortFn: compareValues(locale) }), [locale]);
  const table = useTable(
    {
      features,
      data,
      columns,
      defaultColumn,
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
  const headers = headerGroup?.headers ?? [];
  const stacks = narrowLayout === "stack" && headers.length >= STACK_FROM_COLUMNS;
  /** The name a column shows; empty when it has none, `undefined` until a header that is a component has rendered. */
  const nameOf = (index: number) => {
    const header = headers[index]?.column.columnDef.header;
    const id = headers[index]?.column.id ?? "";
    // Without a header of its own, a display column shows nothing there.
    return typeof header === "string" ? header.trim() : headerNames[id] ?? (columns.some((column) => column.id === id && column.header === undefined) ? "" : undefined);
  };
  const labelOf = (index: number) => nameOf(index) || undefined;
  /** A column that shows no value of the row under a name: an icon, a checkbox, an expand button, the row actions. */
  const isBare = (index: number) => headers[index]!.column.accessorFn === undefined && nameOf(index) === "";
  /** A display column that is for actions by its id, wherever it stands. */
  const isNamedActions = (index: number) => headers[index]!.column.accessorFn === undefined && nameOf(index) !== "" && isActionsId(headers[index]!.column.id);
  const chosenTitle = headers.findIndex((header) => narrowColumns?.[header.column.id] === "title");
  const titleIndex = Math.max(0, chosenTitle === -1 ? headers.findIndex((_, index) => !isBare(index) && !isNamedActions(index)) : chosenTitle);
  const holdsActions = (index: number) => isNamedActions(index) || (isBare(index) && index > titleIndex && isActionsId(headers[index]!.column.id)) || (index === headers.length - 1 && nameOf(index) === "");
  const hasEndValue = headers.some((header) => narrowColumns?.[header.column.id] === "end");
  /** Where the value of a column goes in a stacked row, and whether the name of the column stands before it. */
  function narrowPlace(index: number): { place: keyof typeof stackedPlaces; label?: string; isActions?: boolean } {
    const id = headers[index]!.column.id;
    if (index === titleIndex) return { place: "title" };
    const choice = narrowColumns?.[id];
    if (!choice && index < titleIndex && isBare(index)) return { place: "lead" };
    if (!choice) return holdsActions(index) ? { place: "end", isActions: true } : { place: "meta", label: columnAlign?.[id] === "end" ? labelOf(index) : undefined };
    if (choice === "end" && headers.slice(0, index).some((header, before) => before !== titleIndex && narrowColumns?.[header.column.id] === "end")) return { place: "endBelow" };
    return choice === "labelled" || choice === "title" ? { place: "meta", label: choice === "labelled" ? labelOf(index) : undefined } : { place: choice };
  }
  const sortOptions = headers.filter((header) => header.column.getCanSort()).map((header) => ({ id: header.column.id, label: labelOf(header.index) ?? header.column.id }));
  const selectableIds = selectable ? rows.flatMap((row) => isRowDisabled?.(row.original) ? [] : [row.id]) : [];
  const edge = (index: number) => cardEdge(index, headerGroup?.headers.length ?? 0, selectable);
  /** The checkbox stands under the title of the Card too; pinned columns have a fixed width. */
  const selectionEdge = !stickyFirstColumn && "card-flush:ps-(--card-inset)";
  const selectedOnPage = selectableIds.filter((id) => rowSelection[id]).length;
  /** Without pages below them, the bar above the rows of a phone counts them. */
  const hasPages = !hidePagination && (totalRows > effectivePageSize || pageSizeOptions !== undefined || (selectedCount > 0 && !hideSelectionSummary));
  const footerRow = footer && !loading ? footerLayout(footer, columnIds, columnAlign, stickyFooter && stickyFirstColumn, selectable) : null;

  return (
    <div ref={rootRef} data-slot="data-table" data-stacked={stacks ? (narrow ?? "auto") : undefined} aria-busy={loading || undefined} className={cn(tableFrame, "flex min-w-0 flex-col overflow-hidden", className)}>
      {loading ? <span role="status" className="sr-only">{t("Loading {label}", { label: ariaLabel })}</span> : null}
      {stacks && (selectable || sortOptions.length > 0) && (loading || totalRows > 1 || selectable) ? <div data-slot="data-table-narrow-bar" className="hidden min-h-(--size-step-11) items-center justify-between gap-4 border-b border-border-subtle px-4 stacked:flex">
        {selectable ? <Checkbox isDisabled={loading || selectableIds.length === 0} isSelected={selectableIds.length > 0 && selectedOnPage === selectableIds.length} isIndeterminate={selectedOnPage > 0 && selectedOnPage < selectableIds.length} onChange={(isSelected) => changeSelection(selectionToRowState(isSelected ? "all" : new Set<string>(), rowSelection, selectableIds, rowKey))}>{t("Select all rows")}</Checkbox> : hasPages ? null : <span className="text-xs text-foreground-tertiary tabular-nums">{loading ? null : itemLabel ? `${totalRows} ${itemLabel}` : t("{count} items", { count: totalRows })}</span>}
        {sortOptions.length > 0 && !loading ? <SortMenu
          options={sortOptions}
          value={sorting[0] ? { field: sorting[0].id, direction: sorting[0].desc ? "desc" : "asc" } : UNSORTED}
          defaultValue={UNSORTED}
          onChange={(next) => table.setSorting(sameView(next, UNSORTED) ? [] : [{ id: next.field || sortOptions[0]!.id, desc: next.direction === "desc" }])}
          className="border-transparent bg-transparent px-0 text-foreground-secondary shadow-none hover:bg-transparent"
        /> : null}
      </div> : null}
      <div
        data-slot="data-table-scroll"
        style={maxHeight ? { maxHeight } : undefined}
        onScroll={(event) => setScrolled(event.currentTarget.scrollLeft !== 0)}
        // `relative` keeps hidden text for screen readers inside: in a wide table it would make the page itself scroll.
        className={cn("relative isolate overflow-auto scrollbar-subtle", scrollClassName)}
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
                    selectableIds,
                    rowKey,
                  );
                  changeSelection(next);
                }
              : undefined
          }
          className="w-full border-separate border-spacing-0 bg-background-raised text-body stacked:block"
        >
          <TableHeader className={cn(tableStyle.header, "stacked:block stacked:[&>tr]:flex stacked:[&>tr]:items-center stacked:[&>tr]:px-3.5 stacked:[&>tr]:gap-4 stacked:focus-within:[&>tr]:overflow-x-auto stacked:[&>tr]:border-b stacked:[&>tr]:border-border stacked:[&>tr]:scrollbar-none", // Stacked, the bar above sorts and selects. The header stays for its column names, and shows while the keyboard is in it.
            "stacked:not-focus-within:sr-only")}>
            {selectable ? (
              <Column
                key="select"
                style={selectionStyle}
                className={cn("relative h-(--size-step-10) pointer-coarse:h-(--size-step-11) w-(--size-step-10) border-b border-border px-2 stacked:flex stacked:w-auto stacked:shrink-0 stacked:items-center stacked:border-0 stacked:px-0", selectionEdge, tableStyle.header, stickyFirstColumn && "sticky start-0 z-sticky", stickyHeader && "sticky top-0 z-sticky", stickyFirstColumn && stickyHeader && "z-sticky-corner")}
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
              const sortable = header.column.getCanSort();
              const canSort = !loading && sortable;
              const sorted = header.column.getIsSorted();
              const end = columnAlign?.[header.column.id] === "end";
              const headerText = typeof header.column.columnDef.header === "string" ? header.column.columnDef.header : undefined;
              const shownHeader = headerText === undefined ? <HeaderName name={headerNames[header.column.id]} onName={(name) => setHeaderNames((names) => ({ ...names, [header.column.id]: name }))}><table.FlexRender header={header} /></HeaderName> : <table.FlexRender header={header} />;
              // A header that shows nothing still says what the column holds.
              const unnamed = !header.isPlaceholder && nameOf(index) === "" && (holdsActions(index) || isActionsId(header.column.id) ? t("Actions") : SELECTION_ID.test(header.column.id) ? t("Selection") : undefined);
              const hiddenName = unnamed ? <span className="sr-only">{unnamed}</span> : null;
              return (
                <Column
                  key={header.id}
                  id={columnKey(header.id)}
                  isRowHeader={index === titleIndex}
                  allowsSorting={canSort}
                  style={columnStyle(index, header.column.id)}
                  data-sticky-shadow={(index === 0 && showShadow) || undefined}
                  className={cn(
                    // On touch as high as the area to press of its sort button, which the edge of the table would cut off.
                    "h-(--size-step-10) pointer-coarse:h-(--size-step-11) border-b border-border px-4 text-start whitespace-nowrap", tableStyle.header, edge(index),
                    // The name of a column that cannot be sorted is above each of its values already.
                    stacks && (sortable ? "stacked:flex stacked:w-auto! stacked:min-w-0! stacked:max-w-none! stacked:shrink-0 stacked:items-center stacked:border-0 stacked:px-0" : "stacked:sr-only"),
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
                      className={cn(touchTarget, "group/sort relative inline-flex max-w-full align-middle cursor-pointer items-center gap-1 outline-none transition-colors duration-(--duration-fast) ease-standard hover:text-foreground pressed:opacity-75 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none", end && "flex-row-reverse")}
                      onPress={(event) => header.column.toggleSorting(undefined, event.shiftKey)}
                    >
                      <span className="min-w-0 truncate" title={headerText}>{shownHeader}{hiddenName}</span>
                      {sorted === "asc" ? (
                        <ChevronUp className="size-(--size-step-3-5) shrink-0" aria-hidden />
                      ) : sorted === "desc" ? (
                        <ChevronDown className="size-(--size-step-3-5) shrink-0" aria-hidden />
                      ) : (
                        <ChevronsUpDown className="size-(--size-step-3-5) shrink-0 text-foreground-quaternary transition-colors duration-(--duration-fast) group-hover/sort:text-foreground-secondary" aria-hidden />
                      )}
                    </AriaButton>
                  ) : headerText ? <div className="truncate" title={headerText}>{headerText}</div> : <>{shownHeader}{hiddenName}</>}
                </Column>
              );
            })}
          </TableHeader>
          <TableBody className="stacked:block stacked:data-empty:[&>tr]:block stacked:data-empty:[&>tr>td]:block" renderEmptyState={() => <div data-slot="data-table-empty" className="p-6">{emptyState ?? t("No rows")}</div>}>
            {loading ? Array.from({ length: Math.max(1, Math.floor(loadingRows)) }, (_, index) => <Row key={`loading-${index}`} id={`loading-${index}`} data-slot="data-table-loading-row" className={cn(rowHeight, stackedRow, selectable && "stacked:ps-(--size-step-11)")} textValue={t("Loading")} isDisabled>
              {selectable ? <Cell key="select" style={selectionStyle} className={cn("border-b border-border-subtle px-2", selectionEdge, stackedCell, stackedSelection, stickyFirstColumn && stickyCellClassName)}><Skeleton className="size-(--size-step-4)" /></Cell> : null}
              {headerGroup?.headers.map((header, cellIndex) => {
                const end = columnAlign?.[header.column.id] === "end";
                const place = narrowPlace(cellIndex).place;
                return <Cell key={header.id} style={columnStyle(cellIndex, header.column.id)} className={cn("border-b border-border-subtle px-4", edge(cellIndex), end && "text-end", stackedCell, stacks && (place === "title" ? stackedTitle : place === "lead" ? stackedLead : cn("stacked:order-4 stacked:py-0.5", place === "hidden" && "stacked:hidden")), cellIndex === 0 && stickyFirstColumn && stickyCellClassName)}><Skeleton className={cn("h-(--size-step-3-5) w-full min-w-(--size-step-16)", end && "inline-block w-2/3", place === "title" && "stacked:w-2/3", place === "lead" && "stacked:min-w-(--size-step-6)")} />{cellIndex === titleIndex ? <span className="sr-only">{t("Loading")}</span> : null}</Cell>;
              })}
            </Row>) : rows.flatMap((row, rowIndex) => {
              const groupHeader = renderGroupHeader?.(row.original, rows[rowIndex - 1]?.original);
              const details = renderRowDetails?.(row.original);
              const columnCount = (headerGroup?.headers.length ?? 0) + (selectable ? 1 : 0);
              const disabled = isRowDisabled?.(row.original) ?? false;
              const interactive = !disabled && Boolean(onRowAction || onRowPress);
              const stickyBottom = row.original.id === stickyBottomRowId;
              return [
              groupHeader != null && groupHeader !== false ? <Row key={`${auxiliaryRowPrefix}-group-${row.id}`} id={`${auxiliaryRowPrefix}-group-${row.id}`} data-slot="data-table-group" className="stacked:block" isDisabled>
                <Cell colSpan={columnCount} className={cn("border-b border-border px-4 py-2 card-flush:px-(--card-inset) stacked:block stacked:px-4", tableStyle.groupHeader)}>{groupHeader}</Cell>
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
                  "group/row", rowHeight, stackedRow, selectable && "stacked:ps-(--size-step-11)", tableStyle.row,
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
                  <Cell key="select" style={selectionStyle} className={cn("relative w-(--size-step-10) border-b border-border-subtle px-2", selectionPlace, !footerRow && rowIndex === rows.length - 1 && details == null && "border-b-0", selectionEdge, stackedCell, stackedSelection, stickyFirstColumn && stickyCellClassName, stickyFirstColumn && interactive && stickyCellHoverClassName, stickyBottom && "sticky bottom-0 z-sticky bg-background-raised", stickyFirstColumn && stickyBottom && "z-sticky-corner")}>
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
                  const narrowAs = stacks ? narrowPlace(index) : undefined;
                  return (
                    <Cell
                      key={cell.id}
                      style={columnStyle(index, cell.column.id)}
                      data-narrow={narrowAs?.place}
                      data-label={narrowAs?.label}
                      data-sticky-shadow={(index === 0 && showShadow) || undefined}
                      className={cn(
                        "border-b border-border-subtle px-4 [&>[data-slot=badge]]:align-middle [&>[data-slot=data-table-value]>[data-slot=badge]]:align-middle", cellPlace, edge(index), index === 0 ? "font-medium text-foreground [&_[data-slot=link]]:text-foreground" : columnAlign?.[cell.column.id] === "end" ? "text-foreground" : "text-foreground-secondary", !footerRow && rowIndex === rows.length - 1 && details == null && "border-b-0",
                        columnAlign?.[cell.column.id] === "end" && endAlignClassName,
                        stackedCell, stackedLabel, narrowAs && stackedPlaces[narrowAs.place], narrowAs?.isActions && [stackedActions, hasEndValue && stackedActionsBesideValue],
                        stickyFirstColumn && "whitespace-nowrap",
                        index === 0 && stickyFirstColumn && stickyCellClassName,
                        index === 0 && stickyFirstColumn && interactive && stickyCellHoverClassName,
                        index === 0 && showShadow && stickyShadowClassName,
                        stickyBottom && "sticky bottom-0 z-sticky bg-background-raised",
                        index === 0 && stickyFirstColumn && stickyBottom && "z-sticky-corner",
                      )}
                    >
                      {cap ? (
                        <div data-slot="data-table-value" className="truncate stacked:min-w-0 stacked:max-w-none! stacked:whitespace-normal" style={{ maxWidth: `calc(${cap} - 1.5rem)` }} title={typeof value === "string" || typeof value === "number" ? String(value) : undefined}>
                          <table.FlexRender cell={cell} />
                        </div>
                      ) : stacks ? <StackedValue marks={narrow ? emptyMarks : undefined}><table.FlexRender cell={cell} /></StackedValue> : <table.FlexRender cell={cell} />}
                    </Cell>
                  );
                })}
              </Row>,
              details != null && details !== false ? <Row key={`${auxiliaryRowPrefix}-details-${row.id}`} id={`${auxiliaryRowPrefix}-details-${row.id}`} data-slot="data-table-details" className="stacked:block" isDisabled>
                <Cell colSpan={columnCount} className={cn("border-b border-border-subtle p-4 text-body text-foreground stacked:block stacked:px-4", tableStyle.row)}>{details}</Cell>
              </Row> : null,
              ];
            })}
          </TableBody>
          {footerRow ? <TableFooter data-slot="data-table-footer" className="stacked:block">
            <Row {...footerDataAttributes} key={`${auxiliaryRowPrefix}-footer`} id={`${auxiliaryRowPrefix}-footer`} className={cn(stackedRow, "stacked:border-b-0 stacked:border-t stacked:border-border stacked:after:hidden stacked:gap-x-4")} isDisabled>
              {footerRow.map(({ cell, align, start, insetInlineStart, edgeOfPinnedColumns }, index) => <Cell
                key={`footer-${index}`}
                colSpan={cell.colSpan}
                style={{ insetInlineStart }}
                data-label={stacks && index > 0 ? labelOf(start - (selectable ? 1 : 0)) : undefined}
                data-sticky-shadow={(edgeOfPinnedColumns && showShadow) || undefined}
                className={cn(
                  "border-t border-border-subtle px-4 py-3", tableStyle.footer, cardEdge(index, footerRow.length, false), stackedCell, stackedLabel, "stacked:flex stacked:items-baseline", index === 0 && "stacked:flex-1", stacks && (cell.content == null || cell.content === "") && "stacked:hidden",
                  align === "end" && endAlignClassName,
                  stickyFooter && "sticky bottom-0 z-sticky",
                  insetInlineStart !== undefined && "z-sticky-corner",
                  edgeOfPinnedColumns && showShadow && stickyShadowClassName,
                )}
              >{stacks ? <div data-slot="data-table-value" className={stackedValue}>{cell.content}</div> : cell.content}</Cell>)}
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
        className="border-t border-border px-4 py-2.5 card-flush:px-(--card-inset) card-flush:stacked:px-4"
      /> : null}
    </div>
  );
}

export type { ColumnDef, PaginationState, RowSelectionState, SortingState };

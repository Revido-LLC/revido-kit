"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { tableFeatures, useTable, type ColumnDef } from "@tanstack/react-table";
import { parseDate } from "@internationalized/date";
import { Fragment, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { mergeProps, useFocusRing, useObjectRef, usePress } from "react-aria";
import { Button as AriaButton, useLocale } from "react-aria-components";
import { cn } from "../../lib/cn";
import { rowState, tableStyle, surfaceTier } from "../../lib/surface-styles";
import { Amount } from "../amount/amount";
import { Badge } from "../badge/badge";
import { Checkbox } from "../checkbox/checkbox";
import { ComboBox } from "../combobox/combobox";
import { DatePicker } from "../date-picker/date-picker";
import { TextField } from "../input/text-field";
import { MultiComboBox, type MultiComboBoxOption } from "../multi-combobox/multi-combobox";
import { NumberField } from "../number-field/number-field";
import { Skeleton } from "../skeleton/skeleton";
import { Spinner } from "../spinner/spinner";

/** A linked record keeps its display label even when not in the current async results. */
export interface DataGridLinkedRecord { id: string; label: string }
/** Values passed to commit handlers; dates are ISO calendar dates and percents are fractions (0.25 = 25%). */
export type DataGridValue = string | number | boolean | null | string[] | DataGridLinkedRecord[];

interface ColumnBase<T> {
  id: string;
  header: string;
  /** Initial column width in pixels. @default 180 */
  width?: number;
  /** @default 96 */
  minWidth?: number;
  /** @default 640 */
  maxWidth?: number;
  /** Per-record restrictions stay navigable and expose the reason to assistive technology. */
  isDisabled?: (row: T) => boolean;
  isReadOnly?: (row: T) => boolean;
  disabledReason?: string | ((row: T) => string);
  readOnlyReason?: string | ((row: T) => string);
  render?: (value: DataGridValue, row: T) => ReactNode;
}

/** Discriminated column schema: each kind requires an accessor for its corresponding value type. */
export type DataGridColumn<T> = ColumnBase<T> & (
  | { kind: "text" | "longText" | "date"; getValue: (row: T) => string | null }
  | { kind: "number" | "currency" | "percent"; getValue: (row: T) => number | null; currency?: string }
  | { kind: "checkbox"; getValue: (row: T) => boolean }
  | { kind: "singleSelect"; getValue: (row: T) => string | null; options: MultiComboBoxOption[] }
  | { kind: "multiSelect"; getValue: (row: T) => string[]; options: MultiComboBoxOption[] }
  | { kind: "link"; getValue: (row: T) => DataGridLinkedRecord[]; loadOptions: (query: string, signal: AbortSignal) => Promise<MultiComboBoxOption[]> }
  | { kind: "readonly" | "computed"; getValue: (row: T) => DataGridValue }
);

/** Atomic cell persistence request. Reject the promise to roll back and expose Retry. */
export interface DataGridCellCommit {
  rowId: string;
  columnId: string;
  value: DataGridValue;
  previousValue: DataGridValue;
}

/** Editable grid props; the application owns persistence, filtering and record drawers. */
export interface DataGridProps<T extends { id: string }> extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  ref?: Ref<HTMLDivElement>;
  "aria-label": string;
  /** Rows shown by the grid; replace them after loading or committing an edit. */
  data: T[];
  /** Column definitions, including cell rendering and editing; provide them when configuring the grid. */
  columns: DataGridColumn<T>[];
  /** Persist an edited cell; return a promise so the grid can show pending and failure states. */
  onCellCommit: (change: DataGridCellCommit) => Promise<void>;
  /** Prevent editing the data grid while keeping its content visible; use it for view-only contexts. */
  isReadOnly?: boolean;
  /** Explain why the data grid cannot be used; provide it when disabling an available-looking action. */
  readOnlyReason?: string;
  /** Disable interaction with the data grid; use it when the action is unavailable. */
  isDisabled?: boolean;
  /** Explain why the data grid cannot be used; provide it when disabling an available-looking action. */
  disabledReason?: string;
  /** Omitted entries are visible. Controlled when provided. */
  columnVisibility?: Record<string, boolean>;
  /** Receive visibility changes; use when column preferences are persisted. */
  onColumnVisibilityChange?: (visibility: Record<string, boolean>) => void;
  /** Controlled pixel widths; use onColumnWidthsChange to persist them. */
  columnWidths?: Record<string, number>;
  /** Receive resized column widths; use when column sizing is persisted. */
  onColumnWidthsChange?: (widths: Record<string, number>) => void;
  /** Freeze the first N visible data columns (selection remains pinned too). */
  frozenColumns?: number;
  /** Scroll viewport height in pixels. @default 360 */
  height?: number;
  /** Fixed row height for windowing; must fit the compact field. @default 44 */
  rowHeight?: number;
  /** Windowing can be disabled for short tables. @default true */
  virtualize?: boolean;
  /** Extra mounted rows above and below the viewport. @default 5 */
  overscan?: number;
  /** Enable row selection controls; use when the grid offers bulk actions. */
  selectable?: boolean;
  /** Controlled selected row IDs; provide with onRowSelectionChange when the app owns selection. */
  selectedRowIds?: string[];
  /** Receive selected row IDs; use with selectable grids and app-owned selection. */
  onRowSelectionChange?: (ids: string[]) => void;
  /** Visible record action and Ctrl/Cmd+Enter from an active cell. */
  onRowOpen?: (row: T) => void;
  /** Show the data grid loading state; set it while data is being fetched. */
  loading?: boolean;
  /** Content shown when there are no rows; provide it to explain how to add or find data. */
  emptyState?: ReactNode;
  /** Include a column visibility toolbar. @default true */
  showColumnControls?: boolean;
}

const features = tableFeatures({});
const same = (a: DataGridValue, b: DataGridValue) => JSON.stringify(a) === JSON.stringify(b);
const keyFor = (row: string, column: string) => JSON.stringify([row, column]);
const actionClass = "rounded-pill px-2 py-1 text-xs text-foreground-secondary outline-none transition-[background-color,color] duration-(--duration-fast) ease-standard hover:bg-background-hover pressed:bg-background-active active:bg-background-active focus-visible:ring-3 focus-visible:ring-ring/35 disabled:pointer-events-none disabled:opacity-50 disabled:hover:bg-transparent motion-reduce:transition-none";

interface Save extends DataGridCellCommit {
  status: "pending" | "saved" | "error";
  error?: string;
  sourceValue: DataGridValue;
}
interface Editing { rowId: string; columnId: string; value: DataGridValue; previousValue: DataGridValue; typed?: boolean }

function formatFor<T>(column: DataGridColumn<T>) {
  return column.kind === "currency" ? { style: "currency" as const, currency: column.currency ?? "EUR" }
    : column.kind === "percent" ? { style: "percent" as const } : { maximumFractionDigits: 6 };
}

function CellValue<T>({ column, row, value }: { column: DataGridColumn<T>; row: T; value: DataGridValue }) {
  const t = useKitMessages();
  const { locale } = useLocale();
  if (column.render) return column.render(value, row);
  if (value === null || value === "") return <span className="text-foreground-quaternary">—</span>;
  if (typeof value === "number") return Number.isFinite(value) ? <Amount value={value} format={formatFor(column)} /> : <span>—</span>;
  if (column.kind === "checkbox") return <span aria-label={value ? t("Checked") : t("Unchecked")}>{value ? "✓" : "—"}</span>;
  if (column.kind === "date" && typeof value === "string") {
    try { return <>{parseDate(value).toDate("UTC").toLocaleDateString(locale, { timeZone: "UTC" })}</>; }
    catch { return <>{value}</>; }
  }
  if (column.kind === "singleSelect" || column.kind === "multiSelect") {
    const values = Array.isArray(value) ? value : [String(value)];
    return <span className="flex items-center gap-1 overflow-hidden">{values.map((id) => {
      const option = column.options.find((item) => item.id === id);
      return <Badge key={String(id)} size="sm" tone={option?.tone}>{option?.label ?? String(id)}</Badge>;
    })}</span>;
  }
  if (Array.isArray(value)) return <span className="flex items-center gap-1 overflow-hidden">{value.map((item) =>
    <Badge size="sm" key={typeof item === "string" ? item : item.id}>{typeof item === "string" ? item : item.label}</Badge>)}</span>;
  return <span className="block min-w-0 whitespace-normal wrap-break-word">{String(value)}</span>;
}

function Editor<T>({ column, editing, onChange }: { column: DataGridColumn<T>; editing: Editing; onChange: (value: DataGridValue) => void }) {
  const t = useKitMessages();
  const label = t("{column}, row {row}", { column: column.header, row: editing.rowId });
  const value = editing.value;
  if (column.kind === "checkbox") return <Checkbox aria-label={label} isSelected={value === true} onChange={onChange} />;
  if (column.kind === "number" || column.kind === "currency" || column.kind === "percent") return <NumberField aria-label={label} size="compact"
    value={typeof value === "number" ? value : NaN} formatOptions={formatFor(column)} onChange={(next) => onChange(Number.isFinite(next) ? next : null)} />;
  if (column.kind === "date") {
    let date = null;
    try { date = typeof value === "string" && value ? parseDate(value) : null; } catch { /* Invalid input is shown empty so it can be repaired. */ }
    return <DatePicker aria-label={label} size="compact" value={date} onChange={(next) => onChange(next?.toString() ?? null)} />;
  }
  if (column.kind === "singleSelect") return <ComboBox aria-label={label} items={column.options.map((item) => ({ ...item, tone: undefined,
    label: item.label }))} selectedKey={typeof value === "string" ? value : null} onSelectionChange={(key) => onChange(key === null ? null : String(key))} />;
  if (column.kind === "multiSelect" || column.kind === "link") {
    const links = column.kind === "link" ? value as DataGridLinkedRecord[] : [];
    const selected = column.kind === "link" ? links.map((item) => item.id) : value as string[];
    // A local cache also preserves labels for options selected from remote results.
    return <MultiEditor column={column} label={label} selected={selected} links={links} onChange={onChange} />;
  }
  return <TextField aria-label={label} value={typeof value === "string" ? value : ""} onChange={onChange}
    multiline={column.kind === "longText"} inputClassName={column.kind === "longText" ? "min-h-control-compact" : "h-control-compact"} />;
}

function MultiEditor<T>({ column, label, selected, links, onChange }: {
  column: Extract<DataGridColumn<T>, { kind: "multiSelect" | "link" }>;
  label: string; selected: string[]; links: DataGridLinkedRecord[]; onChange: (value: DataGridValue) => void;
}) {
  const cache = useRef(new Map(links.map((item) => [item.id, item])));
  const loadOptions = useMemo(() => column.kind === "link" ? async (query: string, signal: AbortSignal) => {
    const items = await column.loadOptions(query, signal);
    if (!signal.aborted) for (const item of items) cache.current.set(item.id, item);
    return items;
  } : undefined, [column]);
  return <MultiComboBox aria-label={label} items={column.kind === "multiSelect" ? column.options : links} loadOptions={loadOptions}
    selectedKeys={selected} onSelectionChange={(keys) => onChange(column.kind === "link" ? keys.map((id) => cache.current.get(id) ?? { id, label: id }) : keys)} />;
}

interface GridCellProps extends HTMLAttributes<HTMLDivElement> {
  active: boolean;
  cellRef: (element: HTMLDivElement | null) => void;
  activate: () => void;
}

// Native gridcells use Aria press/focus hooks; the spreadsheet owns its two-mode
// keyboard model rather than layering a second row-navigation model over it.
function GridCell({ active, cellRef, activate, className, children, ...props }: GridCellProps) {
  const { pressProps } = usePress({ onPressStart: activate, preventFocusOnPress: true });
  const { focusProps } = useFocusRing();
  // Restricted cells stay navigable, but cannot be edited: no hover/press fill should imply otherwise.
  const restricted = props["aria-disabled"] !== undefined || props["aria-readonly"] !== undefined;
  return <div {...mergeProps(pressProps, focusProps, props)} ref={cellRef} role="gridcell" tabIndex={active ? 0 : -1}
    aria-selected={active} data-slot="data-grid-cell" data-active={active || undefined}
    className={cn("relative flex min-w-0 items-center border-e border-b border-border-subtle px-2 text-body outline-none focus-visible:ring-3 focus-visible:ring-ring/35", tableStyle.row, restricted ? "focus-visible:bg-background-hover selected:bg-background-selected" : rowState,
      active && "z-raised ring-2 ring-inset ring-ring", className)}>{children}</div>;
}

/**
 * Spreadsheet editing for record collections, with typed field editors, optimistic
 * persistence and fixed-height row windowing. Use for Airtable-style bulk data work;
 * use DataTable for sorting/reporting lists or a form for a single complex record.
 * Enter/F2/typing edits; Escape cancels; Enter saves down; Tab saves across. Arrow
 * keys belong to editors while editing. Ctrl/Cmd+Enter opens the active record.
 *
 * Localize Kit-owned accessible names, actions and announcements with
 * `KitProvider messages` (or nested `KitProvider messages`). Existing
 * label/empty-state props still take precedence. The complete catalog is in
 * `@revido/kit/docs/localization.md`.
 */
export function DataGrid<T extends { id: string }>({ ref, data, columns, onCellCommit, isReadOnly = false, readOnlyReason,
  isDisabled = false, disabledReason, columnVisibility, onColumnVisibilityChange, columnWidths, onColumnWidthsChange,
  frozenColumns = 0, height = 360, rowHeight = 44, virtualize = true, overscan = 5, selectable = false,
  selectedRowIds, onRowSelectionChange, onRowOpen, loading = false, emptyState: emptyStateMessageOverride, showColumnControls = true,
  className, "aria-label": label, ...props }: DataGridProps<T>) {
  const t = useKitMessages();
  const emptyState = emptyStateMessageOverride === undefined ? t("No records") : emptyStateMessageOverride;
  const rootRef = useObjectRef(ref);
  const scrollRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef(new Map<string, HTMLDivElement>());
  const editorRef = useRef<HTMLDivElement>(null);
  const focusRequested = useRef(false);
  const mounted = useRef(true);
  const pendingKeys = useRef(new Set<string>());
  const id = useId();
  const [visibility, setVisibility] = useState<Record<string, boolean>>({});
  const [widths, setWidths] = useState<Record<string, number>>({});
  const [selection, setSelection] = useState<string[]>([]);
  const [scrollTop, setScrollTop] = useState(0);
  const [active, setActive] = useState<{ rowId: string; columnId: string }>();
  const [editing, setEditing] = useState<Editing>();
  const editRef = useRef(editing);
  editRef.current = editing;
  const [saves, setSaves] = useState<Record<string, Save>>({});
  const [announcement, setAnnouncement] = useState("");
  const currentVisibility = columnVisibility ?? visibility;
  const currentWidths = columnWidths ?? widths;
  const selected = selectedRowIds ?? selection;
  const visible = columns.filter((column) => currentVisibility[column.id] !== false);
  const definitions = useMemo(() => columns.map((column) => ({ id: column.id, accessorFn: column.getValue, header: column.header })) as ColumnDef<typeof features, T, unknown>[], [columns]);
  const table = useTable({ features, data, columns: definitions, getRowId: (row) => row.id });
  const rows = table.getRowModel().rows;
  const safeHeight = Math.max(120, height);
  const safeRowHeight = Math.max(36, rowHeight);
  const margin = Math.max(1, Math.floor(overscan));
  const start = virtualize ? Math.max(0, Math.min(Math.max(0, rows.length - 1), Math.floor(scrollTop / safeRowHeight) - margin)) : 0;
  const end = virtualize ? Math.min(rows.length, start + Math.ceil(safeHeight / safeRowHeight) + margin * 2) : rows.length;
  const editingIndex = editing ? rows.findIndex((row) => row.id === editing.rowId) : -1;
  const windowRows = rows.slice(start, end);
  // Keep a scrolled-out editor mounted so an in-progress draft and its picker
  // retain focus/state. All gaps still contribute their exact scroll height.
  if (editingIndex >= 0 && (editingIndex < start || editingIndex >= end)) {
    windowRows.push(rows[editingIndex]!);
    windowRows.sort((a, b) => a.index - b.index);
  }
  const rememberedRow = rows.find((row) => row.id === active?.rowId);
  const activeRow = rememberedRow && windowRows.includes(rememberedRow) ? rememberedRow : windowRows[0];
  const activeColumn = visible.find((column) => column.id === active?.columnId) ?? visible[0];
  const activeKey = activeRow && activeColumn ? keyFor(activeRow.id, activeColumn.id) : undefined;
  const width = (column: DataGridColumn<T>) => Math.max(column.minWidth ?? 96, Math.min(column.maxWidth ?? 640, currentWidths[column.id] ?? column.width ?? 180));
  const selectionWidth = selectable ? 40 : 0;
  const totalWidth = selectionWidth + visible.reduce((sum, column) => sum + width(column), 0) + (onRowOpen ? 72 : 0);
  const template = [selectable ? "40px" : "", ...visible.map((column) => `${width(column)}px`), onRowOpen ? "72px" : ""].filter(Boolean).join(" ");
  const layout = { gridTemplateColumns: template, width: totalWidth };
  const pinned = (index: number): CSSProperties => index < frozenColumns ? { position: "sticky", insetInlineStart: selectionWidth + visible.slice(0, index).reduce((sum, column) => sum + width(column), 0), zIndex: "var(--layer-sticky)" } : {};
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    setSaves((previous) => {
      let next = previous;
      for (const [key, save] of Object.entries(previous)) {
        const row = data.find((item) => item.id === save.rowId);
        const column = columns.find((item) => item.id === save.columnId);
        if (save.status !== "pending" && (!row || !column || (save.status === "saved" && !same(column.getValue(row), save.sourceValue)))) {
          if (next === previous) next = { ...previous };
          delete next[key];
        }
      }
      return next;
    });
  }, [data, columns, saves]);
  useEffect(() => {
    if (editing && (!data.some((row) => row.id === editing.rowId) || !visible.some((column) => column.id === editing.columnId))) setEditing(undefined);
  }, [data, visible, editing]);
  useLayoutEffect(() => {
    if (editing) {
      const input = editorRef.current?.querySelector<HTMLElement>('input,textarea,[role="spinbutton"],button');
      input?.focus();
      if (typeof HTMLInputElement !== "undefined" && input instanceof HTMLInputElement && (input.type === "text" || input.type === "search")) {
        if (editing.typed) input.setSelectionRange(input.value.length, input.value.length);
        else input.select();
      }
    }
  }, [editing?.rowId, editing?.columnId]);
  useLayoutEffect(() => {
    if (!editing && focusRequested.current) {
      const cell = activeKey ? cellRefs.current.get(activeKey) : undefined;
      if (cell) { cell.focus({ preventScroll: true }); cell.scrollIntoView({ block: "nearest", inline: "nearest" }); focusRequested.current = false; }
    }
  }, [editing?.rowId, editing?.columnId, activeKey, start, end]);
  function focusCell(rowIndex: number, columnIndex: number) {
    const r = Math.max(0, Math.min(rows.length - 1, rowIndex));
    const column = visible[Math.max(0, Math.min(visible.length - 1, columnIndex))];
    const row = rows[r];
    if (!row || !column) return;
    focusRequested.current = true;
    setActive({ rowId: row.id, columnId: column.id });
    const scroll = scrollRef.current;
    if (scroll) {
      if (r * safeRowHeight < scroll.scrollTop) scroll.scrollTop = r * safeRowHeight;
      else if ((r + 2) * safeRowHeight > scroll.scrollTop + safeHeight) scroll.scrollTop = (r + 2) * safeRowHeight - safeHeight;
      setScrollTop(scroll.scrollTop);
    }
  }
  function reason(column: DataGridColumn<T>, row: T) {
    const disabled = isDisabled || column.isDisabled?.(row);
    const readonly = isReadOnly || column.kind === "readonly" || column.kind === "computed" || column.isReadOnly?.(row);
    const message = disabled ? disabledReason ?? column.disabledReason : readonly ? readOnlyReason ?? column.readOnlyReason : undefined;
    return { disabled: !!disabled, readonly: !!readonly, message: typeof message === "function" ? message(row) : message ?? (disabled ? t("Editing disabled") : readonly ? t("Read only") : undefined) };
  }
  function begin(row: T, column: DataGridColumn<T>, typed?: string) {
    const key = keyFor(row.id, column.id);
    const restricted = reason(column, row);
    if (loading || restricted.disabled || restricted.readonly || pendingKeys.current.has(key)) return;
    const save = saves[key];
    const value = save ? save.status === "error" ? save.previousValue : save.value : column.getValue(row);
    const seed = typed !== undefined && (column.kind === "text" || column.kind === "longText") ? typed
      : typed !== undefined && ["number", "currency", "percent"].includes(column.kind) && /[0-9]/.test(typed) ? Number(typed) / (column.kind === "percent" ? 100 : 1) : value;
    setActive({ rowId: row.id, columnId: column.id });
    setEditing({ rowId: row.id, columnId: column.id, previousValue: value, value: seed, typed: typed !== undefined });
  }
  async function persist(change: DataGridCellCommit) {
    const key = keyFor(change.rowId, change.columnId);
    if (pendingKeys.current.has(key)) return;
    const row = data.find((item) => item.id === change.rowId);
    const column = columns.find((item) => item.id === change.columnId);
    if (!row || !column || reason(column, row).disabled || reason(column, row).readonly) return;
    pendingKeys.current.add(key);
    const save: Save = { ...change, sourceValue: column.getValue(row), status: "pending" };
    setSaves((previous) => ({ ...previous, [key]: save }));
    try {
      await onCellCommit(change);
      if (mounted.current) { setSaves((previous) => ({ ...previous, [key]: { ...save, status: "saved" } })); setAnnouncement(t("{column}, row {row} saved", { column: column.header, row: row.id })); }
    } catch (error) {
      if (mounted.current) { setSaves((previous) => ({ ...previous, [key]: { ...save, status: "error", error: error instanceof Error ? error.message : t("Could not save") } })); setAnnouncement(t("{column}, row {row} could not be saved", { column: column.header, row: row.id })); }
    } finally { pendingKeys.current.delete(key); }
  }
  function finish(direction?: "down" | "next" | "previous") {
    // NumberField finalizes its localized text on blur (including Tab/Enter).
    // Blur before reading the draft so its synchronous Aria commit reaches editRef.
    const focused = editorRef.current?.ownerDocument.activeElement;
    if (focused && editorRef.current?.contains(focused) && "blur" in focused) (focused as HTMLElement).blur();
    const edit = editRef.current;
    if (!edit) return;
    editRef.current = undefined;
    setEditing(undefined);
    if (!same(edit.value, edit.previousValue)) void persist({ rowId: edit.rowId, columnId: edit.columnId, value: edit.value, previousValue: edit.previousValue });
    const r = rows.findIndex((row) => row.id === edit.rowId);
    const c = visible.findIndex((column) => column.id === edit.columnId);
    if (direction === "down") focusCell(r + 1, c);
    else if (direction === "next") focusCell(c === visible.length - 1 ? r + 1 : r, (c + 1) % visible.length);
    else if (direction === "previous") focusCell(c === 0 ? r - 1 : r, c === 0 ? visible.length - 1 : c - 1);
    else focusCell(r, c);
  }
  function keyboard(event: KeyboardEvent<HTMLDivElement>, row: T, column: DataGridColumn<T>) {
    if (event.nativeEvent.isComposing || event.key === "Process" || event.target !== event.currentTarget) return;
    const r = rows.findIndex((item) => item.id === row.id);
    const c = visible.indexOf(column);
    if (["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(event.key)) {
      event.preventDefault(); focusCell(r + (event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0), c + (event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0));
    } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); if (!isDisabled) onRowOpen?.(row); }
    else if (event.key === "Enter" || event.key === "F2" || (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey)) {
      event.preventDefault(); begin(row, column, event.key.length === 1 ? event.key : undefined);
    } else if (event.key === "Home" || event.key === "End") { event.preventDefault(); focusCell(event.ctrlKey ? (event.key === "Home" ? 0 : rows.length - 1) : r, event.key === "Home" ? 0 : visible.length - 1); }
  }
  function changeSelection(next: string[]) { if (selectedRowIds === undefined) setSelection(next); onRowSelectionChange?.(next); }
  function resize(column: DataGridColumn<T>, next: number) {
    const value = Math.max(column.minWidth ?? 96, Math.min(column.maxWidth ?? 640, next));
    const updated = { ...currentWidths, [column.id]: value };
    if (columnWidths === undefined) setWidths(updated);
    onColumnWidthsChange?.(updated);
  }
  return <div {...props} ref={rootRef} data-slot="data-grid" className={cn("flex min-w-0 flex-col gap-2 text-foreground", className)}>
    <p id={`${id}-instructions`} className="sr-only">{t("Arrow keys move cells. Enter or F2 edits. Escape cancels. Enter saves and moves down. Tab saves and moves across. Control Enter opens a record.")}</p>
    <span role="status" aria-live="polite" className="sr-only">{loading ? t("Loading {label}", { label }) : announcement}</span>
    {showColumnControls ? <div role="group" aria-label={t("{label} columns", { label })} className="flex flex-wrap gap-3">{columns.map((column) =>
      <Checkbox key={column.id} isDisabled={!!editing || isDisabled || (visible.length === 1 && currentVisibility[column.id] !== false)} isSelected={currentVisibility[column.id] !== false}
        onChange={(checked) => { const next = { ...currentVisibility, [column.id]: checked }; if (columnVisibility === undefined) setVisibility(next); onColumnVisibilityChange?.(next); }}>{column.header}</Checkbox>)}</div> : null}
    <div ref={scrollRef} data-slot="data-grid-scroll" style={{ height: safeHeight }} onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)} className="isolate overflow-auto rounded-card border border-border scrollbar-subtle">
      <div role="grid" aria-label={label} aria-describedby={`${id}-instructions`} aria-rowcount={loading ? 6 : Math.max(2, rows.length + 1)} aria-colcount={Math.max(1, visible.length + (selectable ? 1 : 0) + (onRowOpen ? 1 : 0))}
        aria-readonly={isReadOnly || undefined} aria-disabled={isDisabled || undefined} aria-busy={loading || undefined} aria-multiselectable={selectable || undefined} style={{ minWidth: totalWidth }}>
        <div role="row" aria-rowindex={1} className={cn("sticky top-0 z-sticky-header grid", tableStyle.header)} style={{ ...layout, height: safeRowHeight }}>
          {selectable ? <div role="columnheader" aria-colindex={1} className={cn("sticky start-0 z-sticky-corner flex items-center justify-center border-b border-border", tableStyle.header)}>
            <Checkbox aria-label={t("Select all rows")} isDisabled={isDisabled || loading || !rows.length} isSelected={!!rows.length && rows.every((row) => selected.includes(row.id))}
              isIndeterminate={rows.some((row) => selected.includes(row.id)) && !rows.every((row) => selected.includes(row.id))}
              onChange={(checked) => changeSelection(checked ? [...new Set([...selected, ...rows.map((row) => row.id)])] : selected.filter((id) => !rows.some((row) => row.id === id)))} />
          </div> : null}
          {visible.map((column, index) => <div key={column.id} role="columnheader" aria-colindex={index + 1 + (selectable ? 1 : 0)} style={pinned(index)} className={cn("relative flex items-center border-e border-b border-border px-2", tableStyle.header)}>
            <span className="truncate">{column.header}</span>
            <ColumnResize label={column.header} value={width(column)} min={column.minWidth ?? 96} max={column.maxWidth ?? 640} isDisabled={isDisabled} onResize={(next) => resize(column, next)} />
          </div>)}
          {onRowOpen ? <div role="columnheader" aria-colindex={visible.length + 1 + (selectable ? 1 : 0)} className={cn("border-b border-border px-2 py-3", tableStyle.header)}>{t("Record")}</div> : null}
        </div>
        <div role="rowgroup">
          {loading ? Array.from({ length: 5 }, (_, index) => <div role="row" key={index} aria-rowindex={index + 2} style={{ ...layout, height: safeRowHeight }} className="grid">
            {Array.from({ length: visible.length + (selectable ? 1 : 0) + (onRowOpen ? 1 : 0) }, (_, c) => <div role="gridcell" key={c} aria-colindex={c + 1} className="flex items-center border-b border-border-subtle p-2"><Skeleton className="h-(--size-step-4) w-full" /></div>)}
          </div>) : !rows.length || !visible.length ? <div role="row" aria-rowindex={2}><div role="gridcell" aria-colindex={1} className="p-6">{emptyState}</div></div> : <>
            {windowRows.map((row, offset) => <Fragment key={row.id}>
              {row.index > (offset ? windowRows[offset - 1]!.index + 1 : 0) ? <div aria-hidden style={{ height: (row.index - (offset ? windowRows[offset - 1]!.index + 1 : 0)) * safeRowHeight }} /> : null}
              <div role="row" aria-rowindex={row.index + 2} aria-selected={selectable ? selected.includes(row.id) : undefined} className={cn("grid", tableStyle.row)} style={{ ...layout, ...(virtualize ? { height: safeRowHeight } : { minHeight: safeRowHeight }) }}>
              {selectable ? <div role="gridcell" aria-colindex={1} className="sticky start-0 z-sticky flex items-center justify-center border-b border-border-subtle bg-background">
                <Checkbox aria-label={t("Select row {row}", { row: row.id })} isDisabled={isDisabled} isSelected={selected.includes(row.id)} onChange={(checked) => changeSelection(checked ? [...selected, row.id] : selected.filter((id) => id !== row.id))} />
              </div> : null}
              {visible.map((column, index) => {
                const key = keyFor(row.id, column.id);
                const save = saves[key];
                const cellEditing = editing?.rowId === row.id && editing.columnId === column.id;
                const restricted = reason(column, row.original);
                const value = save ? save.status === "error" ? save.previousValue : save.value : column.getValue(row.original);
                return <GridCell key={column.id} active={activeKey === key} cellRef={(element) => { if (element) cellRefs.current.set(key, element); else cellRefs.current.delete(key); }}
                  activate={() => {
                    if (editRef.current && (editRef.current.rowId !== row.id || editRef.current.columnId !== column.id)) finish();
                    if (!editRef.current) { setActive({ rowId: row.id, columnId: column.id }); cellRefs.current.get(key)?.focus(); }
                  }}
                  style={{ ...pinned(index), ...((cellEditing || save?.status === "error") ? { zIndex: "var(--layer-sticky-header)" } : {}) }} aria-colindex={index + 1 + (selectable ? 1 : 0)} aria-disabled={restricted.disabled || undefined} aria-readonly={restricted.readonly || undefined}
                  aria-busy={save?.status === "pending" || undefined} aria-invalid={save?.status === "error" || undefined} aria-errormessage={save?.status === "error" ? `${id}-${row.index}-${index}-error` : undefined}
                  aria-describedby={restricted.message ? `${id}-${row.index}-${index}-reason` : undefined}
                  onKeyDown={(event) => keyboard(event, row.original, column)} onFocus={(event) => { if (event.target === event.currentTarget) setActive({ rowId: row.id, columnId: column.id }); }}
                  onDoubleClick={() => begin(row.original, column)} className={cn(restricted.disabled && "text-foreground-tertiary", cellEditing && "z-sticky overflow-visible")}
                  title={restricted.message}>
                  {restricted.message ? <span id={`${id}-${row.index}-${index}-reason`} className="sr-only">{restricted.message}</span> : null}
                  {cellEditing ? <div ref={editorRef} data-slot="data-grid-editor" className={
                    // position-exception: cell editor, error and resize handle overlay grid cells
                    `absolute inset-x-0 top-0 z-sticky-header rounded-control border border-ring ${surfaceTier.control} p-1 shadow-popover`
                  }
                    onKeyDownCapture={(event) => {
                      if (event.nativeEvent.isComposing) return;
                      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); editRef.current = undefined; setEditing(undefined); focusCell(row.index, index); }
                      // An open picker owns Enter; the next Enter commits the cell.
                      else if (event.key === "Enter" && !event.shiftKey && !(event.target as HTMLElement).closest('[role="dialog"],[role="listbox"]') && !editorRef.current?.querySelector('[aria-expanded="true"]')) {
                        event.preventDefault(); event.stopPropagation(); finish("down");
                      } else if (event.key === "Tab") { event.preventDefault(); event.stopPropagation(); finish(event.shiftKey ? "previous" : "next"); }
                    }}>
                    <Editor column={column} editing={editing} onChange={(next) => { if (editRef.current) { const updated = { ...editRef.current, value: next }; editRef.current = updated; setEditing(updated); } }} />
                    <div className="flex justify-end gap-1"><AriaButton className={actionClass} onPress={() => { editRef.current = undefined; setEditing(undefined); focusCell(row.index, index); }}>{t("Cancel")}</AriaButton><AriaButton className={actionClass} onPress={() => finish()}>{t("Save")}</AriaButton></div>
                  </div> : <span className="min-w-0 flex-1"><CellValue column={column} row={row.original} value={value} /></span>}
                  {save?.status === "pending" ? <Spinner size="sm" label={t("Saving {column}, row {row}", { column: column.header, row: row.id })} /> : null}
                  {save?.status === "error" && !cellEditing ? <span data-slot="data-grid-error" className={
                    // position-exception: cell editor, error and resize handle overlay grid cells
                    `absolute inset-x-0 top-full z-sticky-header rounded-control border border-destructive ${surfaceTier.popover} p-2 text-xs text-destructive shadow-popover`
                  }>
                    <span role="alert" id={`${id}-${row.index}-${index}-error`}>{t("{column}, row {row}: {error}", { column: column.header, row: row.id, error: save.error ?? "" })}</span>
                    <AriaButton className={actionClass} isDisabled={restricted.disabled || restricted.readonly} onPress={() => { void persist({ rowId: save.rowId, columnId: save.columnId, value: save.value, previousValue: save.previousValue }); }}>{t("Retry")}</AriaButton>
                  </span> : null}
                </GridCell>;
              })}
              {onRowOpen ? <div role="gridcell" aria-colindex={visible.length + 1 + (selectable ? 1 : 0)} className="flex items-center border-b border-border-subtle bg-background"><AriaButton aria-label={t("Open row {row}", { row: row.id })} isDisabled={isDisabled} onPress={() => onRowOpen(row.original)} className={actionClass}>{t("Open")}</AriaButton></div> : null}
            </div></Fragment>)}
            {(windowRows.at(-1)?.index ?? -1) < rows.length - 1 ? <div aria-hidden style={{ height: (rows.length - (windowRows.at(-1)?.index ?? -1) - 1) * safeRowHeight }} /> : null}
          </>}
        </div>
      </div>
    </div>
  </div>;
}

function ColumnResize({ label, value, min, max, isDisabled, onResize }: { label: string; value: number; min: number; max: number; isDisabled: boolean; onResize: (next: number) => void }) {
  const t = useKitMessages();
  const drag = useRef<{ x: number; value: number }>(null);
  const [dragging, setDragging] = useState(false);
  const { focusProps } = useFocusRing();
  const stopDragging = () => { drag.current = null; setDragging(false); };
  return <div {...focusProps} role="separator" aria-label={t("Resize {label}", { label })} aria-orientation="vertical" aria-valuenow={value} aria-valuemin={min} aria-valuemax={max} aria-disabled={isDisabled || undefined}
    tabIndex={isDisabled ? -1 : 0} data-slot="data-grid-resizer" data-dragging={dragging || undefined} className={cn(
      // position-exception: cell editor, error and resize handle overlay grid cells
      "absolute inset-y-0 end-0 w-(--size-step-2) touch-none outline-none transition-colors duration-(--duration-fast) ease-standard focus-visible:ring-3 focus-visible:ring-ring/35 motion-reduce:transition-none",
      isDisabled ? "cursor-not-allowed opacity-50" : "cursor-col-resize hover:bg-border-strong active:bg-primary data-[dragging]:bg-primary",
    )}
    onKeyDown={(event) => { if (isDisabled) return; if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); onResize(value + (event.key === "ArrowRight" ? 1 : -1) * (event.shiftKey ? 40 : 10)); } }}
    onPointerDown={(event) => { if (isDisabled) return; event.preventDefault(); event.currentTarget.focus(); drag.current = { x: event.clientX, value }; setDragging(true); event.currentTarget.setPointerCapture?.(event.pointerId); }}
    onPointerMove={(event) => { if (drag.current) onResize(drag.current.value + event.clientX - drag.current.x); }}
    onPointerUp={stopDragging} onPointerCancel={stopDragging} onLostPointerCapture={stopDragging} />;
}

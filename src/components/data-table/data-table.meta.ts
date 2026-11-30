// No "use client": plain data and class maps shared by DataTable, its column presets and the tests.
import type { DataTableAlign, DataTableBreakpoint, DataTableColumnMeta } from "./data-table";

/** The business-column presets DataTable knows how to size, align and keep from wrapping. */
export type DataTableColumnKind = "money" | "number" | "date" | "identifier" | "stack" | "status" | "actions";

/** Responsive priority: 1 is always shown; 2, 3 and 4 leave below the `sm`, `md` and `lg` viewport breakpoints. */
export type DataTablePriority = 1 | 2 | 3 | 4;

const priorityBreakpoint: Record<number, DataTableBreakpoint> = { 2: "sm", 3: "md", 4: "lg" };

/** The viewport breakpoint a column hides below, from its `meta.priority`; undefined when it never hides. */
export function breakpointOf(meta: DataTableColumnMeta | undefined): DataTableBreakpoint | undefined {
  return meta?.priority ? priorityBreakpoint[meta.priority] : undefined;
}

/** The priority that hides below `breakpoint` (sm 2, md 3, lg 4): what the presets' `hideBelow` option sets. */
export function priorityFor(breakpoint: DataTableBreakpoint): DataTablePriority {
  return breakpoint === "sm" ? 2 : breakpoint === "md" ? 3 : 4;
}

/** Alignment a column resolves to: its meta, else the preset's default, else start. */
export function alignOf(meta: DataTableColumnMeta | undefined): DataTableAlign {
  if (meta?.align) return meta.align;
  return meta?.kind === "money" || meta?.kind === "number" ? "end" : "start";
}

const kindClassName: Record<DataTableColumnKind, string> = {
  money: "whitespace-nowrap tabular-nums min-w-(--size-step-24)",
  number: "whitespace-nowrap tabular-nums min-w-(--size-step-16)",
  date: "whitespace-nowrap tabular-nums min-w-(--size-step-24)",
  identifier: "whitespace-nowrap tabular-nums min-w-(--size-step-24)",
  status: "whitespace-nowrap min-w-(--size-step-24)",
  // Takes the free width; a near-zero max width lets the content truncate instead of stretching the column.
  stack: "w-full max-w-(--size-step-0-5) min-w-(--size-step-28)",
  // Shrinks to its buttons and never clips them.
  actions: "w-px whitespace-nowrap",
};
// The stack cell owns its vertical rhythm, as it holds two lines.
const kindCellOnlyClassName: Partial<Record<DataTableColumnKind, string>> = { stack: "py-2" };

/** Classes a column adds to its header (`part="header"`) and body and loading cells. */
export function columnClassName(meta: DataTableColumnMeta | undefined, part: "header" | "cell"): string {
  if (!meta) return "";
  return [
    meta.kind ? (part === "header" && meta.kind === "stack" ? "w-full min-w-(--size-step-28)" : kindClassName[meta.kind]) : "",
    part === "cell" && meta.kind ? (kindCellOnlyClassName[meta.kind] ?? "") : "",
    part === "cell" && meta.mono ? "font-mono" : "",
  ].filter(Boolean).join(" ");
}

import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { tableStyle, rowState } from "../../lib/surface-styles";

export type TableAlign = "start" | "end" | "center";

const ALIGN: Record<TableAlign, string> = { start: "text-start", end: "text-end tabular-nums", center: "text-center" };

/** Plain semantic table using the same header and row surfaces as DataTable. */
export function Table({ className, ...props }: ComponentProps<"table">) {
  return <table data-slot="table" className={cn("border-separate border-spacing-0 text-body", tableStyle.row, className)} {...props} />;
}

export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn(tableStyle.header, className)} {...props} />;
}

export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn(tableStyle.row, className)} {...props} />;
}

export function TableFooter({ className, ...props }: ComponentProps<"tfoot">) {
  return <tfoot data-slot="table-footer" className={cn(tableStyle.footer, className)} {...props} />;
}

export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return <tr data-slot="table-row" className={cn(tableStyle.row, rowState, className)} {...props} />;
}

export function TableHead({ align = "start", className, ...props }: Omit<ComponentProps<"th">, "align"> & {
  /** Horizontal alignment of the header text. Use `"end"` above a numeric column. */
  align?: TableAlign;
}) {
  return <th data-slot="table-head" className={cn("border-b border-border px-3 py-2", ALIGN[align], tableStyle.header, className)} {...props} />;
}

export function TableCell({ align = "start", className, ...props }: Omit<ComponentProps<"td">, "align"> & {
  /** Horizontal alignment of the cell. `"end"` right-aligns (in reading direction) with tabular numbers, for numeric columns. */
  align?: TableAlign;
}) {
  return <td data-slot="table-cell" className={cn("border-b border-border-subtle px-3 py-2", align !== "start" && ALIGN[align], tableStyle.row, className)} {...props} />;
}

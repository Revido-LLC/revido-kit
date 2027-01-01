import type { ComponentProps, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { tableStyle, rowState } from "../../lib/surface-styles";

export type TableAlign = "start" | "end" | "center";

const ALIGN: Record<TableAlign, string> = { start: "text-start", end: "text-end tabular-nums", center: "text-center" };

/** On a Card the outer columns keep to its edge. */
const CARD_EDGE = "card-flush:first:ps-(--card-inset) card-flush:last:pe-(--card-inset)";

/** Plain semantic table using the same header and row surfaces as DataTable. It fills its container; directly on an unpadded `Card` its outer columns line up with the `CardHeader`. */
export function Table({ className, ...props }: ComponentProps<"table">) {
  return <table data-slot="table" className={cn("w-full border-separate border-spacing-0 text-body card-flush:overflow-hidden card-flush:rounded-card [[data-slot=card]:has(>[data-slot=card-header])_&]:card-flush:rounded-t-none", tableStyle.row, className)} {...props} />;
}

/** The header rows of a Table: one TableRow with a TableHead for each column. */
export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn(tableStyle.header, className)} {...props} />;
}

/** The data rows of a Table. */
export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn(tableStyle.row, className)} {...props} />;
}

/** The closing rows of a Table, for totals. */
export function TableFooter({ className, ...props }: ComponentProps<"tfoot">) {
  return <tfoot data-slot="table-footer" className={cn(tableStyle.footer, className)} {...props} />;
}

/** One row of a Table, with the same hover and selected tint as a DataTable row. */
export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return <tr data-slot="table-row" className={cn(tableStyle.row, rowState, className)} {...props} />;
}

/** The name of a column. Align it like the cells under it. */
export function TableHead({ align = "start", className, ...props }: Omit<ComponentProps<"th">, "align"> & {
  /** Horizontal alignment of the header text. Use `"end"` above a numeric column. */
  align?: TableAlign;
}) {
  return <th data-slot="table-head" className={cn("h-(--size-step-10) border-b border-border px-3 py-2", CARD_EDGE, ALIGN[align], tableStyle.header, className)} {...props} />;
}

/** One value in a row of a Table. `align="end"` lines numbers up under each other. */
export function TableCell({ align = "start", className, ...props }: Omit<ComponentProps<"td">, "align"> & {
  /** Horizontal alignment of the cell. `"end"` right-aligns (in reading direction) with tabular numbers, for numeric columns. */
  align?: TableAlign;
}) {
  return <td data-slot="table-cell" className={cn("h-(--size-step-12) border-b border-border-subtle px-3 py-2", CARD_EDGE, "card-flush:[:where(table>:last-child>tr:last-child)>&]:border-b-0", align !== "start" && ALIGN[align], tableStyle.row, className)} {...props} />;
}

export interface TableTitleProps extends ComponentProps<"div"> {
  /** Second line under the title: the kind, the client, an email address. */
  detail?: ReactNode;
  /** An Avatar or IconTile before the two lines. */
  leading?: ReactNode;
}

/** First cell of a row that carries two lines: the title, a Link or text, over a quieter detail. Works in Table and in a DataTable column. */
export function TableTitle({ detail, leading, className, children, ...props }: TableTitleProps) {
  return <div data-slot="table-title" className={cn("flex min-w-0 items-center gap-3", className)} {...props}>
    {leading}
    <div className="flex min-w-0 flex-col">
      <div className="min-w-0 truncate font-medium text-foreground">{children}</div>
      {detail == null ? null : <div data-slot="table-title-detail" className="min-w-0 truncate text-xs font-normal text-foreground-tertiary stacked:text-body stacked:leading-5">{detail}</div>}
    </div>
  </div>;
}

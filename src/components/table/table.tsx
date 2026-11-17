import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { tableStyle, rowState } from "../../lib/surface-styles";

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

export function TableHead({ className, ...props }: ComponentProps<"th">) {
  return <th data-slot="table-head" className={cn("border-b border-border px-3 py-2 text-start", tableStyle.header, className)} {...props} />;
}

export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return <td data-slot="table-cell" className={cn("border-b border-border-subtle px-3 py-2", tableStyle.row, className)} {...props} />;
}

"use client";

import type { ReactNode } from "react";
import { useScrollStop } from "./use-scroll-stop";

interface ExampleMatrixProps<R, C> {
  label: string;
  rows: readonly R[];
  columns: readonly C[];
  rowHeading?: string;
  rowLabel?: (row: R) => ReactNode;
  columnLabel?: (column: C) => ReactNode;
  renderCell: (row: R, column: C) => ReactNode;
}

/**
 * Documentation-only matrix: both axes share grid tracks, and the row labels
 * remain visible when a narrow reference page scrolls through the columns, by
 * touch, pointer or keyboard.
 * Use a compact preview instead of this helper on the canvas.
 */
export function ExampleMatrix<R, C>({
  label, rows, columns, rowHeading, rowLabel = (row) => String(row), columnLabel = (column) => String(column), renderCell,
}: ExampleMatrixProps<R, C>) {
  const scrollStop = useScrollStop<HTMLDivElement>(`${label}, scrollable`);
  return (
    <div {...scrollStop} data-slot="example-matrix" className="min-w-0 overflow-x-auto rounded-card border border-border-subtle bg-background-raised scrollbar-subtle outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
      <div role="table" aria-label={label} className="grid w-max min-w-full"
        style={{ gridTemplateColumns: `max-content repeat(${columns.length}, minmax(max-content, 1fr))` }}>
        <div role="row" className="contents">
          <div role={rowHeading ? "columnheader" : "cell"} className="sticky start-0 z-raised bg-background-sunken px-3 py-2 text-xs font-medium whitespace-nowrap text-foreground-secondary">{rowHeading}</div>
          {columns.map((column, index) => <div key={index} role="columnheader" className="bg-background-sunken px-3 py-2 text-center text-xs font-medium whitespace-nowrap text-foreground-secondary">{columnLabel(column)}</div>)}
        </div>
        {rows.map((row, index) => (
          <div key={index} role="row" className="contents">
            <div role="rowheader" className="sticky start-0 z-raised flex items-center border-bs border-border-subtle bg-background-raised px-3 py-2 text-xs font-medium whitespace-nowrap text-foreground-secondary">{rowLabel(row)}</div>
            {columns.map((column, columnIndex) => <div key={columnIndex} role="cell" className="flex items-center justify-center border-bs border-border-subtle px-3 py-2">{renderCell(row, column)}</div>)}
          </div>
        ))}
      </div>
    </div>
  );
}

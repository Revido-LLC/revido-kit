import type { ReactNode } from "react";

interface ExampleMatrixProps<R, C> {
  label: string;
  rows: readonly R[];
  columns: readonly C[];
  rowLabel?: (row: R) => ReactNode;
  columnLabel?: (column: C) => ReactNode;
  renderCell: (row: R, column: C) => ReactNode;
}

/**
 * Documentation-only matrix: both axes share grid tracks, and the row labels
 * remain visible when a narrow reference page scrolls through the columns.
 * Use a compact preview instead of this helper on the canvas.
 */
export function ExampleMatrix<R, C>({
  label, rows, columns, rowLabel = (row) => String(row), columnLabel = (column) => String(column), renderCell,
}: ExampleMatrixProps<R, C>) {
  return (
    <div data-slot="example-matrix" className="w-full max-w-full overflow-x-auto scrollbar-subtle">
      <div role="table" aria-label={label} className="grid w-max min-w-full"
        style={{ gridTemplateColumns: `max-content repeat(${columns.length}, minmax(max-content, 1fr))` }}>
        <div role="row" className="contents">
          <div role="columnheader" className="sticky start-0 z-raised bg-background-raised px-3 py-2" />
          {columns.map((column, index) => <div key={index} role="columnheader" className="px-3 py-2 text-center text-2xs whitespace-nowrap text-foreground-tertiary">{columnLabel(column)}</div>)}
        </div>
        {rows.map((row, index) => (
          <div key={index} role="row" className="contents">
            <div role="rowheader" className="sticky start-0 z-raised flex items-center bg-background-raised px-3 py-2 text-2xs whitespace-nowrap text-foreground-tertiary">{rowLabel(row)}</div>
            {columns.map((column, columnIndex) => <div key={columnIndex} role="cell" className="flex items-center justify-center px-3 py-2">{renderCell(row, column)}</div>)}
          </div>
        ))}
      </div>
    </div>
  );
}

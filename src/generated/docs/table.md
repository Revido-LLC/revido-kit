# Table

> A plain semantic table with the same compact header and page-surface rows as DataTable and DataGrid.

- Status: **stable**
- Category: Data display
- Import: `import { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/table

Plain semantic table using the same header and row surfaces as DataTable.

## When to use

- Displaying a small static table without sorting or selection.

## When not to use

- Sorting, selection, pagination or editable cells: use DataTable or DataGrid.

## Keyboard

- The table uses normal reading order; Tab reaches any links or controls inside its cells.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Numeric columns

Right-align numeric columns with align="end" on both the heading and the cells; digits use tabular figures so they line up.

Usage fragment · Supply the application values shown below.

```tsx
<TableHead align="end">Total</TableHead>
<TableCell align="end">12,50</TableCell>
```

### Simple table

Shows simple table with Table. Use it for displaying a small static table without sorting or selection.

Usage fragment · Supply the application values shown below.

```tsx
<Table><TableHeader><TableRow><TableHead>Name</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Review</TableCell></TableRow></TableBody></Table>
```

## Tokens

- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--background-selected` — Selected rows and items. Accent-tinted, translucent. (oklch(0.548 0.205 269.41 / 12%) / dark oklch(0.548 0.205 269.41 / 22%))

## Related

- [DataTable](https://kit.revido.co/components/data-table.md)
- [DataGrid](https://kit.revido.co/components/data-grid.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `table/simple-table` — Shows simple table with Table. Use it for displaying a small static table without sorting or selection.
- `table/numeric-columns` — Right-align numeric columns with align="end" on both the heading and the cells; digits use tabular figures so they line up.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

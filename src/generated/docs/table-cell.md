# TableCell

> TableCell is a part of Table.

- Status: **stable**
- Category: Data display
- Import: `import { TableCell } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/table-cell

## When to use

- Use TableCell in Table.

## When not to use

- Use Table for the full pattern.

## Keyboard

- The table uses normal reading order; Tab reaches any links or controls inside its cells.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `align` | `TableAlign` | `"start"` | Horizontal alignment of the cell. `"end"` right-aligns (in reading direction) with tabular numbers, for numeric columns. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Table](https://kit.revido.co/components/table.md) for the complete composition.

## Examples

### Numeric columns

Shows TableCell in the Table pattern. Use it when composing that part of Table.

Usage fragment · Supply the application values shown below.

```tsx
<TableHead align="end">Total</TableHead>
<TableCell align="end">12,50</TableCell>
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
    "align": {
      "type": "string",
      "enum": [
        "start",
        "end",
        "center"
      ],
      "description": "Horizontal alignment of the cell. `\"end\"` right-aligns (in reading direction) with tabular numbers, for numeric columns.",
      "default": "start"
    },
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

- `table-cell/numeric-columns#12-50` — Right-align numeric columns with align="end" on both the heading and the cells; digits use tabular figures so they line up.
- `table-cell/simple-table` — Shows simple table with Table. Use it for displaying a small static table without sorting or selection.
- `table-cell/numeric-columns` — Right-align numeric columns with align="end" on both the heading and the cells; digits use tabular figures so they line up.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

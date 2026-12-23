# TableFooter

> TableFooter is a part of Table.

- Status: **stable**
- Category: Data display
- Import: `import { TableFooter } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/table-footer

## When to use

- Use TableFooter in Table.

## When not to use

- Use Table for the full pattern.

## Keyboard

- The table uses normal reading order; Tab reaches any links or controls inside its cells.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Table](https://kit.revido.co/components/table.md) for the complete composition.

## Examples

### TableFooter part

Shows TableFooter in the Table pattern. Use it when composing that part of Table.

Usage fragment · Supply the application values shown below.

```tsx
<Table><TableFooter><TableRow><TableCell>12 results</TableCell></TableRow></TableFooter></Table>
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

- Readiness: **documented**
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

- `table-footer/numeric-columns#total` — Right-align numeric columns with align="end" on both the heading and the cells; digits use tabular figures so they line up. (documented: Parent example does not contain TableFooter.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

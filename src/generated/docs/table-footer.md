# TableFooter

> The closing rows of a Table, for totals.

- Status: **stable**
- Category: Data display
- Import: `import { TableFooter } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/table-footer

The closing rows of a Table, for totals.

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
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { TableFooter, Table, TableHeader, TableRow, TableHead, TableBody, TableCell, TableTitle } from "@revido/kit";

export function Example() {
  return (
    <Table aria-label="Hours">
      <TableHeader><TableRow><TableHead>Task</TableHead><TableHead>Hours</TableHead></TableRow></TableHeader>
      <TableBody><TableRow><TableCell><TableTitle detail="Website redesign">Design</TableTitle></TableCell><TableCell>12</TableCell></TableRow></TableBody>
      <TableFooter><TableRow><TableCell>Total</TableCell><TableCell>12</TableCell></TableRow></TableFooter>
    </Table>
  );
}
```

See [Table](https://kit.revido.co/components/table.md) for the complete composition.

## Examples

### TableFooter part

Shows TableFooter in the Table pattern. Use it when composing that part of Table.

Usage fragment · Supply the application values shown below.

```tsx
<Table aria-label="Hours">
  <TableHeader><TableRow><TableHead>Task</TableHead><TableHead>Hours</TableHead></TableRow></TableHeader>
  <TableBody><TableRow><TableCell><TableTitle detail="Website redesign">Design</TableTitle></TableCell><TableCell>12</TableCell></TableRow></TableBody>
  <TableFooter><TableRow><TableCell>Total</TableCell><TableCell>12</TableCell></TableRow></TableFooter>
</Table>
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--background-input-subtle` — Quiet resting inputs inside raised panels; a small sunken step that lifts on focus. (oklch(0.978 0.0024 75) / dark oklch(0.195 0.0055 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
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
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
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

- `table-footer/sample` — A short, complete TableFooter.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

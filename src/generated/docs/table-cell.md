# TableCell

> One value in a row of a Table.

- Status: **stable**
- Category: Data display
- Import: `import { TableCell } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/table-cell

One value in a row of a Table. `align="end"` lines numbers up under each other.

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
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

See [Table](https://kit.revido.co/components/table.md) for the complete composition.

## Examples

### In a card, with two lines per row

Shows TableCell in the Table pattern. Use it when composing that part of Table.

Usage fragment · Supply the application values shown below.

```tsx
<Card>
  <CardHeader>
    <CardTitle>Team members <Badge size="sm">2</Badge></CardTitle>
    <CardDescription>People with access to this project.</CardDescription>
    <CardAction><Button variant="outline" size="sm">Export</Button><Button size="sm">Invite</Button></CardAction>
  </CardHeader>
  <Table>
    <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Role</TableHead></TableRow></TableHeader>
    <TableBody>
      <TableRow>
        <TableCell><TableTitle leading={<Avatar name="Sam Lee" isDecorative />} detail="sam@willow.example">Sam Lee</TableTitle></TableCell>
        <TableCell>Designer</TableCell>
      </TableRow>
    </TableBody>
  </Table>
</Card>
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

- `table-cell/numeric-columns#12-50` — Right-align numeric columns with align="end" on both the heading and the cells; digits use tabular figures so they line up.
- `table-cell/simple-table` — Shows simple table with Table. Use it for displaying a small static table without sorting or selection.
- `table-cell/numeric-columns` — Right-align numeric columns with align="end" on both the heading and the cells; digits use tabular figures so they line up.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

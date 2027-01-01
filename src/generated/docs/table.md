# Table

> A plain semantic table with the same light header band and rows as DataTable and DataGrid.

- Status: **stable**
- Category: Data display
- Import: `import { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableTitle } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/table

Plain semantic table using the same header and row surfaces as DataTable. It fills its container; directly on an unpadded `Card` its outer columns line up with the `CardHeader`.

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
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### In a card, with two lines per row

Put the table straight into a Card under its CardHeader: the card is the frame, a Badge in the title shows the count, and TableTitle gives the first cell a second line and an avatar.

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

- `table/simple-table` — Shows simple table with Table. Use it for displaying a small static table without sorting or selection.
- `table/numeric-columns` — Right-align numeric columns with align="end" on both the heading and the cells; digits use tabular figures so they line up.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

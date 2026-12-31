# TableTitle

> First cell of a row that carries two lines: the title, a Link or text, over a quieter detail.

- Status: **stable**
- Category: Data display
- Import: `import { TableTitle } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/table-title

First cell of a row that carries two lines: the title, a Link or text, over a quieter detail. Works in Table and in a DataTable column.

## When to use

- Use TableTitle in Table.

## When not to use

- Use Table for the full pattern.

## Keyboard

- The table uses normal reading order; Tab reaches any links or controls inside its cells.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `detail` | `ReactNode` |  | Second line under the title: the kind, the client, an email address. |
| `leading` | `ReactNode` |  | An Avatar or IconTile before the two lines. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

See [Table](https://kit.revido.co/components/table.md) for the complete composition.

## Examples

### In a card, with two lines per row

Shows TableTitle in the Table pattern. Use it when composing that part of Table.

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
        <TableCell><TableTitle leading={<Avatar name="Sam Lee" isDecorative />} detail="sam@acme.example">Sam Lee</TableTitle></TableCell>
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

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `detail`, `leading`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "detail": {
      "x-kit": "node",
      "description": "Second line under the title: the kind, the client, an email address."
    },
    "leading": {
      "x-kit": "node",
      "description": "An Avatar or IconTile before the two lines."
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

- `table-title/in-a-card-with-two-lines-per-row` — Put the table straight into a Card under its CardHeader: the card is the frame, a Badge in the title shows the count, and TableTitle gives the first cell a second line and an avatar. (documented: Mixed text and element children need explicit slots.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

# ListRowGroup

> Visual group heading above a block of `ListRow`s.

- Status: **stable**
- Category: Data display
- Import: `import { ListRowGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/list-row-group

Visual group heading above a block of `ListRow`s. Pass `divided` when the list below is a
`divided` `ListView` in a `Card`, so the heading lines up with the rows. Not a RAC section —
place it above a `ListView`, one `ListView` per group (each group reorders on its own with `onReorder`).

## When to use

- Use ListRowGroup in ListView.

## When not to use

- Use ListView for the full pattern.

## Keyboard

- ↑ / ↓ — move between rows
- Enter / Space — activate the focused row
- Shift+↑ / ↓ — extend selection (multi)
- Reorderable lists: press and drag anywhere on a row (grab cursor on hover; touch: long press, so scrolling still works); links, buttons and inputs inside the row never start a drag
- Reorderable lists: Tab from a row to its drag handle and move up / move down buttons — Enter moves the row; Tab again leaves the row
- Reorderable lists: Enter on the drag handle starts a keyboard drag; ↑ / ↓ choose a place; Enter drops; Escape cancels

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `ReactNode` |  | Group heading (e.g. status name). |
| `count` | `number \| string` |  | Optional count badge text. |
| `divided` | `boolean` | `false` | Set when the group's `ListView` is `divided`: the heading takes the same 24px inset as the rows (and the `CardHeader`) instead of the 8px of a free-standing list. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [ListView](https://kit.revido.co/components/list-view.md) for the complete composition.

## Examples

### Divided groups in a card

Shows ListRowGroup in the ListView pattern. Use it when composing that part of ListView.

Usage fragment · Supply the application values shown below.

```tsx
<Card>
  <CardHeader><CardTitle size="large"><h2>Shipments</h2></CardTitle></CardHeader>
  <ListRowGroup divided label="Needs attention" count={1} />
  <ListView aria-label="Needs attention" divided>…</ListView>
</Card>
```

## Tokens

- `h-row`
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--background-selected` — Selected rows and items. Accent-tinted, translucent. (oklch(0.548 0.205 269.41 / 12%) / dark oklch(0.548 0.205 269.41 / 22%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--size-step-1` — Kit inner-part size scale step 1 (4px). Parent layouts own component dimensions. (0.25rem)

## Related

- [ListRow](https://kit.revido.co/components/list-row.md)
- [DataTable](https://kit.revido.co/components/data-table.md)
- [StatusLabel](https://kit.revido.co/components/status-label.md)
- [Badge](https://kit.revido.co/components/badge.md)
- [Peek](https://kit.revido.co/components/peek.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `label`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "x-kit": "node",
      "description": "Group heading (e.g. status name)."
    },
    "count": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "string"
        }
      ],
      "description": "Optional count badge text."
    },
    "divided": {
      "type": "boolean",
      "description": "Set when the group's `ListView` is `divided`: the heading takes the same 24px inset as the rows\n(and the `CardHeader`) instead of the 8px of a free-standing list.",
      "default": false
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
  "x-kit-aria": true,
  "required": [
    "label"
  ]
}
```

## Candidates

- `list-row-group/grouped#in-progress` — Shows grouped with ListView. Use it for issue / task / lead lists with inline status and assignee.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

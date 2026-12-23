# StatusLabel

> Status icon + status name — the standard way to show a work item's status.

- Status: **stable**
- Category: Data display
- Import: `import { StatusLabel } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/status-label

Status icon + status name — the standard way to show a work item's status.
Colour is never the only cue: the text carries the meaning.

## When to use

- Use StatusLabel in StatusIcon.

## When not to use

- Use StatusIcon for the full pattern.

## Keyboard

- The status icon adds no focus stop; its accessible status is read with the surrounding content.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `category` (required) | `"backlog" \| "blocked" \| "cancelled" \| "done" \| "in-progress" \| "in-review" \| "todo"` |  | Category that selects the matching visual and label for status label; set it from the item status. |
| `children` (required) | `ReactNode` |  | The status name, e.g. "In review". |
| `color` | `string` |  | Icon colour (any CSS colour or `var(--token)`); the text stays neutral. |
| `progress` | `number` |  | Filled fraction (0–1) within an active category. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [StatusIcon](https://kit.revido.co/components/status-icon.md) for the complete composition.

## Examples

### With property slots

Shows StatusLabel in the StatusIcon pattern. Use it when composing that part of StatusIcon.

Usage fragment · Supply the application values shown below.

```tsx
<ListView aria-label="Tasks" items={tasks} selectionMode="single">
  {(item) => (
    <ListRow
      id={item.id}
      title={item.title}
      trailing={<StatusLabel category={item.category}>{item.category}</StatusLabel>}
    />
  )}
</ListView>
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--warning` — Role: warning feedback tier. warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--success` — Role: success feedback tier. success text, icons and solid fills (AA on surfaces). (oklch(0.5 0.13 150) / dark oklch(0.79 0.13 150))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))

## Related

- [Badge](https://kit.revido.co/components/badge.md)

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
    "category": {
      "type": "string",
      "enum": [
        "backlog",
        "blocked",
        "cancelled",
        "done",
        "in-progress",
        "in-review",
        "todo"
      ],
      "description": "Category that selects the matching visual and label for status label; set it from the item status."
    },
    "color": {
      "type": "string",
      "description": "Icon colour (any CSS colour or `var(--token)`); the text stays neutral."
    },
    "progress": {
      "type": "number",
      "description": "Filled fraction (0–1) within an active category."
    },
    "children": {
      "x-kit": "node",
      "description": "The status name, e.g. \"In review\"."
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
    "category",
    "children"
  ]
}
```

## Candidates

- `status-label/workflow-positions#in-progress` — Fifteen workflow statuses, with hue and fill advancing within active categories. Foreground-mixed ink remains legible on each popover surface.
- `status-label/workflow-positions#pr-open` — Fifteen workflow statuses, with hue and fill advancing within active categories. Foreground-mixed ink remains legible on each popover surface.
- `status-label/workflow-positions#final-review` — Fifteen workflow statuses, with hue and fill advancing within active categories. Foreground-mixed ink remains legible on each popover surface.
- `status-label/categories#in-progress` — One glyph per category; colours come from tokens unless the workflow defines its own.
- `status-label/categories#done` — One glyph per category; colours come from tokens unless the workflow defines its own.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

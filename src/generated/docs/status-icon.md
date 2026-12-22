# StatusIcon

> Workflow status glyph with per-status hue and position fill; StatusLabel adds its name.

- Status: **stable**
- Category: Data display
- Import: `import { StatusIcon, StatusLabel } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/status-icon

Linear-style status glyph, drawn per status **category**: backlog (dashed
ring), todo (ring), in progress (half), in review (three quarters), done
(filled check), cancelled (filled x), blocked (ring with a bar).

Use it in rows, kanban cards and pickers, always next to the status name
(or with `label`). Pass `color` for a workflow hue and `progress` for its position within a category. For a
labelled status use StatusLabel; for non-status chips use Badge.

## When to use

- Work-item status in rows, kanban cards, pickers and peek headers.
- Any workflow status — map the status to its category, pass its hue as `color` and its fill fraction as `progress`.

## When not to use

- Non-status labels (tags, counts, Draft/Beta) — use Badge.
- On its own without a name or `label` — colour and shape alone are not enough.

## Keyboard

- The status icon adds no focus stop; its accessible status is read with the surrounding content.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `category` (required) | `"backlog" \| "blocked" \| "cancelled" \| "done" \| "in-progress" \| "in-review" \| "todo"` |  | Category that selects the matching visual and label for status icon; set it from the item status. |
| `color` | `string` |  | Any CSS colour or `var(--token)`. Defaults to the category's token colour. |
| `label` | `string` |  | Accessible name. Omit when visible text names the status (decorative). |
| `progress` | `number` |  | Filled fraction (0–1) within an active category, in workflow position order. May also be inherited from --status-progress on a containing board lane. |
| `size` | `number` | `14` | Pixel size (square). Default 14. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Workflow positions

Fifteen workflow statuses, with hue and fill advancing within active categories. Foreground-mixed ink remains legible on each popover surface.

Usage fragment · Supply the application values shown below.

```tsx
<StatusLabel category="in-progress" color="var(--warning)" progress={0.25}>In Progress</StatusLabel>
<StatusLabel category="in-progress" color="var(--info)" progress={0.5}>PR Open</StatusLabel>
<StatusLabel category="in-review" color="var(--primary-text)" progress={0.75}>Final Review</StatusLabel>
```

### Categories

One glyph per category; colours come from tokens unless the workflow defines its own.

Usage fragment · Supply the application values shown below.

```tsx
<StatusLabel category="in-progress">In progress</StatusLabel>
<StatusLabel category="done">Done</StatusLabel>
```

### Custom status hue

Workflow statuses keep their own colour; pass it as a CSS colour or token var.

Usage fragment · Supply the application values shown below.

```tsx
<StatusLabel category="in-review" color={status.color}>{status.name}</StatusLabel>
```

### Icon only

In tight spots (a kanban card corner), give the icon a `label` so it is announced.

Usage fragment · Supply the application values shown below.

```tsx
<StatusIcon category="blocked" label="Blocked" />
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
      "description": "Category that selects the matching visual and label for status icon; set it from the item status."
    },
    "color": {
      "type": "string",
      "description": "Any CSS colour or `var(--token)`. Defaults to the category's token colour."
    },
    "progress": {
      "type": "number",
      "description": "Filled fraction (0–1) within an active category, in workflow position order.\nMay also be inherited from --status-progress on a containing board lane."
    },
    "size": {
      "type": "number",
      "description": "Pixel size (square). Default 14.",
      "default": 14
    },
    "label": {
      "type": "string",
      "description": "Accessible name. Omit when visible text names the status (decorative)."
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
    },
    "name": {
      "type": "string"
    },
    "target": {
      "type": "string"
    },
    "type": {
      "type": "string"
    },
    "href": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "category"
  ]
}
```

## Candidates

- `status-icon/icon-only` — In tight spots (a kanban card corner), give the icon a `label` so it is announced.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

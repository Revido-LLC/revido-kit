# KanbanCard

> Shared lane-card surface; app links, press handlers and drag sensors stay with the board.

- Status: **stable**
- Category: Layout
- Import: `import { KanbanCard } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/kanban-card

Shared lane-card surface; app links, press handlers and drag sensors stay with the board.

## When to use

- Use KanbanCard in KanbanBoard.

## When not to use

- Use KanbanBoard for the full pattern.

## Keyboard

- Tab focuses the board or its card controls.
- ArrowLeft/ArrowRight scroll one column when the board is focused; Home/End reach the ends.
- Card and drag controls retain their own keyboard events.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `accent` | `{ color: string; width?: 2 \| 3; }` |  | Stored entity-identification edge. Width 2 or 3 uses the existing border scale. |
| `colors` | `{ background: string; foreground: string; }` |  | Stored business-brand preview fill and contrasting text; ordinary surfaces use theme tokens. |
| `isDragging` | `boolean` |  | Card is being dragged in place (dimmed). |
| `isOverlay` | `boolean` |  | Card is the floating drag preview. |
| `isSelected` | `boolean` |  | The current selection in the consuming board. |
| `padding` | `"none" \| "sm" \| "md" \| "lg"` |  | Self-padding: `none` (default; flush tables and lists), `sm` 12px, `md` 16px, `lg` 24px. Use instead of a `p-*` class. |
| `setNodeRef` | `((node: HTMLDivElement) => void)` |  | Optional app drag ref; standard React ref is also supported. |
| `variant` | `"default" \| "interactive"` |  | Surface interaction treatment; use interactive when the card contains or opens a link or button. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [KanbanBoard](https://kit.revido.co/components/kanban-board.md) for the complete composition.

## Examples

### Card states

Shows KanbanCard in the KanbanBoard pattern. Use it when composing that part of KanbanBoard.

Usage fragment · Supply the application values shown below.

```tsx
<KanbanCard isSelected={selected} isDragging={isDragging} setNodeRef={setNodeRef} tabIndex={0}>
  <KanbanCardTitle>Client portal</KanbanCardTitle>
</KanbanCard>
```

## Tokens

- `kanban-column-width`
- `spacing`
- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `border-border-subtle`
- `--radius-card` — Cards and panels. (0.5rem)
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [Page](https://kit.revido.co/components/page.md)
- [StatusIcon](https://kit.revido.co/components/status-icon.md)
- [Tooltip](https://kit.revido.co/components/tooltip.md)
- [Card](https://kit.revido.co/components/card.md)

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
    "variant": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "default",
            "interactive"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "Surface interaction treatment; use interactive when the card contains or opens a link or button."
    },
    "padding": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "none",
            "sm",
            "md",
            "lg"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "Self-padding: `none` (default; flush tables and lists), `sm` 12px, `md` 16px, `lg` 24px. Use instead of a `p-*` class."
    },
    "colors": {
      "type": "object",
      "properties": {
        "background": {
          "type": "string"
        },
        "foreground": {
          "type": "string"
        }
      },
      "required": [
        "background",
        "foreground"
      ],
      "additionalProperties": false,
      "description": "Stored business-brand preview fill and contrasting text; ordinary surfaces use theme tokens."
    },
    "accent": {
      "type": "object",
      "properties": {
        "color": {
          "type": "string"
        },
        "width": {
          "type": "number",
          "enum": [
            2,
            3
          ]
        }
      },
      "required": [
        "color"
      ],
      "additionalProperties": false,
      "description": "Stored entity-identification edge. Width 2 or 3 uses the existing border scale."
    },
    "isDragging": {
      "type": "boolean",
      "description": "Card is being dragged in place (dimmed)."
    },
    "isSelected": {
      "type": "boolean",
      "description": "The current selection in the consuming board."
    },
    "setNodeRef": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Optional app drag ref; standard React ref is also supported."
    },
    "isOverlay": {
      "type": "boolean",
      "description": "Card is the floating drag preview."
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

- `kanban-card/card-built-from-parts` — Compose the card parts when your record does not fit WorkItemKanbanCard.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `setNodeRef` — Function/render prop requires application code; it is not a literal or binding.

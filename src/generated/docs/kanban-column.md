# KanbanColumn

> A status lane with a labelled header and independently scrolling body.

- Status: **stable**
- Category: Layout
- Import: `import { KanbanColumn } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/kanban-column

A status lane with a labelled header and independently scrolling body.
Width is the --kanban-column-width token, defaulting to 80 spacing units
(320px in the Kit theme). Directly in a board that is narrower than that, as on a
small phone, it is less, so the edge of the next lane shows; a width of your own
stays as it is. Override the token for a whole board, not each column's width utility. App drag/drop refs and state are optional.

## When to use

- Use KanbanColumn in KanbanBoard.

## When not to use

- Use KanbanBoard for the full pattern.

## Keyboard

- Tab focuses the board or its card controls.
- ArrowLeft/ArrowRight scroll one column when the board is focused; Home/End reach the ends.
- Card and drag controls retain their own keyboard events.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `count` (required) | `number \| string` |  | Number of cards, shown after the name. |
| `name` (required) | `string` |  | Column name, shown as its heading. |
| `addAction` | `KanbanColumnAddAction` |  | Shows a + button that adds a card to this column. |
| `bodyClassName` | `string` |  | Placement classes for the column's body. |
| `children` | `ReactNode` |  | The cards, 8px apart, or a `KanbanEmptyState`. Cards in a wrapper of your own are spaced by that wrapper. |
| `isOver` | `boolean` | `false` | A card is dragged over the column: highlights its body. |
| `secondaryCount` | `{ value: number \| string; label: string; }` |  | A different measure; its label is available to assistive tech and in a tooltip. |
| `setNodeRef` | `((node: HTMLElement) => void)` |  | Attach the app's droppable ref to the column body. |
| `statusColor` | `string` |  | A workflow colour token, e.g. var(--status-in-progress). |
| `statusIcon` | `"backlog" \| "blocked" \| "cancelled" \| "done" \| "in-progress" \| "in-review" \| "todo"` | `"todo"` | Status glyph before the name. |
| `tooltip` | `string` |  | Explains the column in a tooltip on an info button beside the name. |
| `trailing` | `ReactNode` |  | Extra control or metadata at the end of the header. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

See [KanbanBoard](https://kit.revido.co/components/kanban-board.md) for the complete composition.

## Examples

### Workflow board

Shows KanbanColumn in the KanbanBoard pattern. Use it when composing that part of KanbanBoard.

Usage fragment · Supply the application values shown below.

```tsx
<Page bleed fill>
  <KanbanBoard aria-label="Project delivery">
    <KanbanColumn name="Todo" count={items.length} addAction={{ label: "Add to Todo", onPress: addItem }}>
      {items.map(item => <WorkItemKanbanCard key={item.id} title={item.name} />)}
    </KanbanColumn>
  </KanbanBoard>
</Page>
```

## Tokens

- `kanban-column-width`
- `spacing`
- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `border-border-subtle`
- `--radius-card` — Cards and panels. (0.75rem)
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

- Slots: `trailing`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Column name, shown as its heading."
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
      "description": "Number of cards, shown after the name."
    },
    "statusIcon": {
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
      "description": "Status glyph before the name.",
      "default": "todo"
    },
    "statusColor": {
      "type": "string",
      "description": "A workflow colour token, e.g. var(--status-in-progress)."
    },
    "secondaryCount": {
      "type": "object",
      "properties": {
        "value": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "string"
            }
          ]
        },
        "label": {
          "type": "string"
        }
      },
      "required": [
        "value",
        "label"
      ],
      "additionalProperties": false,
      "description": "A different measure; its label is available to assistive tech and in a tooltip."
    },
    "tooltip": {
      "type": "string",
      "description": "Explains the column in a tooltip on an info button beside the name."
    },
    "trailing": {
      "x-kit": "node",
      "description": "Extra control or metadata at the end of the header."
    },
    "addAction": {
      "type": "object",
      "properties": {
        "label": {
          "type": "string"
        }
      },
      "required": [
        "label"
      ],
      "additionalProperties": false,
      "description": "Shows a + button that adds a card to this column."
    },
    "setNodeRef": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Attach the app's droppable ref to the column body."
    },
    "isOver": {
      "type": "boolean",
      "description": "A card is dragged over the column: highlights its body.",
      "default": false
    },
    "bodyClassName": {
      "type": "string",
      "description": "Placement classes for the column's body."
    },
    "children": {
      "x-kit": "node",
      "description": "The cards, 8px apart, or a `KanbanEmptyState`. Cards in a wrapper of your own are spaced by that wrapper."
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
  "x-kit-aria": true,
  "required": [
    "name",
    "count"
  ]
}
```

## Candidates

- `kanban-column/board-with-an-empty-column` — Keep a column on the board when it has no cards, and say so in plain words.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `addAction.onPress` — Event handler; use component events/actions with an app binding.
- `setNodeRef` — Function or render prop; needs app code.

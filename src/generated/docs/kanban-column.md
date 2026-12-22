# KanbanColumn

> A status lane with a labelled header and independently scrolling body.

- Status: **stable**
- Category: Layout
- Import: `import { KanbanColumn } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/kanban-column

A status lane with a labelled header and independently scrolling body.
Width is the --kanban-column-width token, defaulting to 80 spacing units
(320px in the Kit theme). Override the token for a whole board, not each
column's width utility. App drag/drop refs and state are optional.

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
| `count` (required) | `number \| string` |  | Numeric total shown by kanban column; provide it when users need the size of the associated set. |
| `name` (required) | `string` |  | Visible name shown by kanban column; provide it to identify the column or item. |
| `addAction` | `KanbanColumnAddAction` |  | Creation control in kanban column; provide it when users can add a card to this column. |
| `bodyClassName` | `string` |  | Layout classes for the body of kanban column; use them when a board requires a different width or placement. |
| `children` | `ReactNode` |  | Content rendered inside the kanban column; provide it when composing its body or slots. |
| `isOver` | `boolean` | `false` | Controls whether the kanban column over is shown or enabled; set it when that state applies. |
| `secondaryCount` | `{ value: number \| string; label: string; }` |  | A different measure; its label is available to assistive tech and in a tooltip. |
| `setNodeRef` | `((node: HTMLElement) => void)` |  | Attach the app's droppable ref to the column body. |
| `statusColor` | `string` |  | A workflow colour token, e.g. var(--status-in-progress). |
| `statusIcon` | `"backlog" \| "blocked" \| "cancelled" \| "done" \| "in-progress" \| "in-review" \| "todo"` | `"todo"` | Status glyph shown by kanban column; provide it when the column status has a known icon. |
| `tooltip` | `string` |  | Accessible explanatory tooltip for kanban column; provide it when its label alone is unclear. |
| `trailing` | `ReactNode` |  | Content placed after the main label in kanban column; use it for metadata or a secondary control. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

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

- Slots: `trailing`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Visible name shown by kanban column; provide it to identify the column or item."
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
      "description": "Numeric total shown by kanban column; provide it when users need the size of the associated set."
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
      "description": "Status glyph shown by kanban column; provide it when the column status has a known icon.",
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
      "description": "Accessible explanatory tooltip for kanban column; provide it when its label alone is unclear."
    },
    "trailing": {
      "x-kit": "node",
      "description": "Content placed after the main label in kanban column; use it for metadata or a secondary control."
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
      "description": "Creation control in kanban column; provide it when users can add a card to this column."
    },
    "setNodeRef": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Attach the app's droppable ref to the column body."
    },
    "isOver": {
      "type": "boolean",
      "description": "Controls whether the kanban column over is shown or enabled; set it when that state applies.",
      "default": false
    },
    "bodyClassName": {
      "type": "string",
      "description": "Layout classes for the body of kanban column; use them when a board requires a different width or placement."
    },
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the kanban column; provide it when composing its body or slots."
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
    "name",
    "count"
  ]
}
```

## Candidates

- `kanban-column/board-with-an-empty-column` — Keep a column on the board when it has no cards, and say so in plain words.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `addAction.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `setNodeRef` — Function/render prop requires application code; it is not a literal or binding.

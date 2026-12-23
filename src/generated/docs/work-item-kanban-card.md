# WorkItemKanbanCard

> The standard work-item card: id + menu, title, priority + tags, client, SP, avatar.

- Status: **stable**
- Category: Layout
- Import: `import { WorkItemKanbanCard } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/work-item-kanban-card

The standard work-item card: id + menu, title, priority + tags, client, SP, avatar.

## When to use

- Use WorkItemKanbanCard in KanbanBoard.

## When not to use

- Use KanbanBoard for the full pattern.

## Keyboard

- Tab focuses the board or its card controls.
- ArrowLeft/ArrowRight scroll one column when the board is focused; Home/End reach the ends.
- Card and drag controls retain their own keyboard events.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `ReactNode` |  | Visible title of the work item kanban card; provide it when the item needs a named heading. |
| `accent` | `{ color: string; width?: 2 \| 3; }` |  | Stored entity-identification edge. Width 2 or 3 uses the existing border scale. |
| `assignee` | `ReactNode` |  | Footer right: assignee avatar. |
| `children` | `ReactNode` |  | Extra rows between the tags and the footer (progress, expanded content). |
| `client` | `ReactNode` |  | Footer left: client / project / value. |
| `colors` | `{ background: string; foreground: string; }` |  | Stored business-brand preview fill and contrasting text; ordinary surfaces use theme tokens. |
| `displayId` | `ReactNode` |  | Human-readable record ID shown by work item kanban card; provide it when the record has an external reference. |
| `isDragging` | `boolean` |  | Card is being dragged in place (dimmed). |
| `isOverlay` | `boolean` |  | Card is the floating drag preview. |
| `isSelected` | `boolean` |  | The current selection in the consuming board. |
| `menu` | `ReactNode` |  | Right side of the header row (usually a `KanbanCardMenuButton`). |
| `padding` | `"none" \| "sm" \| "md" \| "lg"` |  | Self-padding: `none` (default; flush tables and lists), `sm` 12px, `md` 16px, `lg` 24px. Use instead of a `p-*` class. |
| `points` | `ReactNode` |  | Footer right, before the avatar: story points. |
| `priority` | `ReactNode` |  | Priority badge — capitalised via `formatPriorityLabel` by the caller's badge. |
| `setNodeRef` | `((node: HTMLDivElement) => void)` |  | Optional app drag ref; standard React ref is also supported. |
| `tags` | `ReactNode` |  | Outline tags, e.g. `<KanbanCardTag>Bug</KanbanCardTag>`. |
| `variant` | `"default" \| "interactive"` |  | Surface interaction treatment; use interactive when the card contains or opens a link or button. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [KanbanBoard](https://kit.revido.co/components/kanban-board.md) for the complete composition.

## Examples

### Workflow board

Shows WorkItemKanbanCard in the KanbanBoard pattern. Use it when composing that part of KanbanBoard.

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

- Slots: `displayId`, `menu`, `title`, `priority`, `tags`, `children`, `client`, `points`, `assignee`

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
    "displayId": {
      "x-kit": "node",
      "description": "Human-readable record ID shown by work item kanban card; provide it when the record has an external reference."
    },
    "menu": {
      "x-kit": "node",
      "description": "Right side of the header row (usually a `KanbanCardMenuButton`)."
    },
    "title": {
      "x-kit": "node",
      "description": "Visible title of the work item kanban card; provide it when the item needs a named heading."
    },
    "priority": {
      "x-kit": "node",
      "description": "Priority badge — capitalised via `formatPriorityLabel` by the caller's badge."
    },
    "tags": {
      "x-kit": "node",
      "description": "Outline tags, e.g. `<KanbanCardTag>Bug</KanbanCardTag>`."
    },
    "children": {
      "x-kit": "node",
      "description": "Extra rows between the tags and the footer (progress, expanded content)."
    },
    "client": {
      "x-kit": "node",
      "description": "Footer left: client / project / value."
    },
    "points": {
      "x-kit": "node",
      "description": "Footer right, before the avatar: story points."
    },
    "assignee": {
      "x-kit": "node",
      "description": "Footer right: assignee avatar."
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
    "title"
  ]
}
```

## Candidates

- `work-item-kanban-card/board-with-an-empty-column` — Keep a column on the board when it has no cards, and say so in plain words.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `setNodeRef` — Function/render prop requires application code; it is not a literal or binding.

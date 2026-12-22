# KanbanEmptyState

> Empty lane hint or creation action; drop feedback takes precedence over the action.

- Status: **stable**
- Category: Layout
- Import: `import { KanbanEmptyState } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/kanban-empty-state

Empty lane hint or creation action; drop feedback takes precedence over the action.

## When to use

- Use KanbanEmptyState in KanbanBoard.

## When not to use

- Use KanbanBoard for the full pattern.

## Keyboard

- Tab focuses the board or its card controls.
- ArrowLeft/ArrowRight scroll one column when the board is focused; Home/End reach the ends.
- Card and drag controls retain their own keyboard events.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `message` (required) | `string` |  | Main message shown by kanban empty state; provide it when communicating the current state. |
| `actionLabel` | `string` |  | Text for the action control in the kanban empty state; customize it for the surrounding action. |
| `isOver` | `boolean` | `false` | Controls whether the kanban empty state over is shown or enabled; set it when that state applies. |
| `onAction` | `(() => void)` |  | Handle action from the kanban empty state; provide it when the application needs to respond to that interaction. |

See [KanbanBoard](https://kit.revido.co/components/kanban-board.md) for the complete composition.

## Examples

### Drop and empty states

Shows KanbanEmptyState in the KanbanBoard pattern. Use it when composing that part of KanbanBoard.

Usage fragment · Supply the application values shown below.

```tsx
<KanbanColumn name="Doing" count={0} statusIcon="in-progress" setNodeRef={setNodeRef} isOver={isOver}>
  <KanbanEmptyState isOver={isOver} message="No items" onAction={addItem} actionLabel="Add item" />
</KanbanColumn>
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

### Props schema

```json
{
  "type": "object",
  "properties": {
    "isOver": {
      "type": "boolean",
      "description": "Controls whether the kanban empty state over is shown or enabled; set it when that state applies.",
      "default": false
    },
    "message": {
      "type": "string",
      "description": "Main message shown by kanban empty state; provide it when communicating the current state."
    },
    "actionLabel": {
      "type": "string",
      "description": "Text for the action control in the kanban empty state; customize it for the surrounding action."
    }
  },
  "additionalProperties": false,
  "required": [
    "message"
  ]
}
```

### Events

```json
[
  {
    "name": "onAction",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `kanban-empty-state/board-with-an-empty-column` — Keep a column on the board when it has no cards, and say so in plain words.

## Unsupported props

- `onAction` — Event handlers are not settable props; use component events/actions with an app binding.

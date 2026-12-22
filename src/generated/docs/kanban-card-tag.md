# KanbanCardTag

> An outline tag chip ("Bug", "Portal").

- Status: **stable**
- Category: Layout
- Import: `import { KanbanCardTag } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/kanban-card-tag

An outline tag chip ("Bug", "Portal").

## When to use

- Use KanbanCardTag in KanbanBoard.

## When not to use

- Use KanbanBoard for the full pattern.

## Keyboard

- Tab focuses the board or its card controls.
- ArrowLeft/ArrowRight scroll one column when the board is focused; Home/End reach the ends.
- Card and drag controls retain their own keyboard events.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` | `"category-1" \| "category-2" \| "category-3" \| "category-4" \| "danger" \| "info" \| "neutral" \| "primary" \| "success" \| "warning"` |  | Colour role. Defaults to `neutral`. Status tones (`neutral`, `primary`, `success`, `warning`, `danger`, `info`) mean state; category tones (`category-1`...`category-4`) mean kind and carry no status meaning. The Kit does not name the categories: the app picks one tone per kind and keeps it stable. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [KanbanBoard](https://kit.revido.co/components/kanban-board.md) for the complete composition.

## Examples

### Card built from parts

Shows KanbanCardTag in the KanbanBoard pattern. Use it when composing that part of KanbanBoard.

Usage fragment · Supply the application values shown below.

```tsx
<KanbanCard>
  <KanbanCardHeader id="LEAD-8" />
  <KanbanCardTitle>Fernwood rebrand</KanbanCardTitle>
  <KanbanCardTags>
    <KanbanCardTag>Design</KanbanCardTag>
  </KanbanCardTags>
  <KanbanCardFooter>Proposal due Friday</KanbanCardFooter>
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
    "tone": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "category-1",
            "category-2",
            "category-3",
            "category-4",
            "danger",
            "info",
            "neutral",
            "primary",
            "success",
            "warning"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "Colour role. Defaults to `neutral`. Status tones (`neutral`, `primary`, `success`, `warning`,\n`danger`, `info`) mean state; category tones (`category-1`...`category-4`) mean kind and carry no\nstatus meaning. The Kit does not name the categories: the app picks one tone per kind and keeps\nit stable."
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

- `kanban-card-tag/card-built-from-parts` — Compose the card parts when your record does not fit WorkItemKanbanCard.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

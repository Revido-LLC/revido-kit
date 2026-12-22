# KanbanBoard

> Horizontally scrolling workflow lanes. Nest KanbanColumn with name/count and WorkItemKanbanCard with title inside KanbanBoard; use Page bleed fill when the board owns page scrolling.

- Status: **stable**
- Category: Layout
- Import: `import { KanbanBoard, KanbanColumn, KanbanEmptyState, KanbanCard, KanbanCardHeader, KanbanCardTitle, KanbanCardTags, KanbanCardTag, KanbanCardFooter, KanbanCardMenuButton, WorkItemKanbanCard } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/kanban-board

The horizontal board scroller. Use inside Page bleed fill for edge-to-edge
lanes; first/last lanes and snap positions retain the 16px / md:24px gutter.
In an inset Page the existing gutter is preserved without double padding.
Arrow keys scroll one lane; Home/End reach the ends when the board itself
is focused. Card controls keep their own keyboard events. Lanes own vertical
scrolling; drag/drop sensors and mutations belong to the consuming app.

## When to use

- Workflow boards with a status lane per column, inside Page bleed fill.
- Use KanbanEmptyState for empty lanes and isOver/isDragging/isSelected to reflect app-owned drag and selection state.

## When not to use

- Tables or grouped task lists.
- Drag/drop sensors or business mutations — the consuming app owns those.

## Keyboard

- Tab focuses the board or its card controls.
- ArrowLeft/ArrowRight scroll one column when the board is focused; Home/End reach the ends.
- Card and drag controls retain their own keyboard events.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `fill` | `boolean` | `true` | Own scrolling within the available panel height. Default true. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Workflow board

Shows workflow board with KanbanBoard. Use it for workflow boards with a status lane per column, inside Page bleed fill.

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

### Card states

Shows card states with KanbanBoard. Use it for workflow boards with a status lane per column, inside Page bleed fill.

Usage fragment · Supply the application values shown below.

```tsx
<KanbanCard isSelected={selected} isDragging={isDragging} setNodeRef={setNodeRef} tabIndex={0}>
  <KanbanCardTitle>Client portal</KanbanCardTitle>
</KanbanCard>
```

### Drop and empty states

Shows drop and empty states with KanbanBoard. Use it for workflow boards with a status lane per column, inside Page bleed fill.

Usage fragment · Supply the application values shown below.

```tsx
<KanbanColumn name="Doing" count={0} statusIcon="in-progress" setNodeRef={setNodeRef} isOver={isOver}>
  <KanbanEmptyState isOver={isOver} message="No items" onAction={addItem} actionLabel="Add item" />
</KanbanColumn>
```

### Board with an empty column

Keep a column on the board when it has no cards, and say so in plain words.

Usage fragment · Supply the application values shown below.

```tsx
<KanbanBoard aria-label="Website launch" fill={false}>
  <KanbanColumn name="In progress" statusIcon="in-progress" count={1}>
    <WorkItemKanbanCard displayId="WEB-14" title="Write the pricing page" client="Harbor Studio" points="3 SP" />
  </KanbanColumn>
  <KanbanColumn name="Done" statusIcon="done" count={0}>
    <KanbanEmptyState message="No finished tasks yet" />
  </KanbanColumn>
</KanbanBoard>
```

### Card built from parts

Compose the card parts when your record does not fit WorkItemKanbanCard.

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

### Card actions button

Name the card in the label, because a board repeats this button on every card.

Usage fragment · Supply the application values shown below.

```tsx
<KanbanCardMenuButton label="Actions for Fernwood rebrand" />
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
    "fill": {
      "type": "boolean",
      "description": "Own scrolling within the available panel height. Default true.",
      "default": true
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

- `kanban-board/board-with-an-empty-column` — Keep a column on the board when it has no cards, and say so in plain words.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

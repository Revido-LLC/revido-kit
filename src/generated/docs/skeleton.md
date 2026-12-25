# Skeleton

> Layout-shaped pulsing placeholder for loading content; still under reduced motion.

- Status: **stable**
- Category: Feedback
- Import: `import { Skeleton } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/skeleton

A layout-shaped loading placeholder (pulsing sunken block; the pulse stops
under reduced motion). Size it with className to match the content it
stands in for, or use a list, conversations, table, card or stat preset. Presets are hidden
from assistive technology: label the enclosing loading region once.

Use for page and panel loading together with the top progress bar. Don't
use a Spinner for page loading, and don't leave skeletons for errors or
empty results — show the empty/error state instead.

## When to use

- Page, panel and list loading — shape it like the content that will appear.

## When not to use

- Inside buttons — Button `loading` shows a spinner.
- Errors or empty results — show the error or empty state.

## Keyboard

- The loading placeholder adds no focus stop or keyboard action.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` | `number` | `4` | Number of equally sized cells for the table preset. |
| `rows` | `number` | `3` | Number of placeholder rows for list, conversations and table presets. |
| `variant` | `"block" \| "list" \| "conversations" \| "table" \| "card" \| "stat"` | `"block"` | Shape matching the loaded content. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### List rows

Match the row height (36px) and the avatar/title layout of the real list.

Usage fragment · Supply the application values shown below.

```tsx
<div role="status" aria-label="Loading tasks">
  <Skeleton variant="list" rows={3} />
</div>
```

### Conversations

Stands in for ConversationRow while an inbox loads, with the same height, avatar and spacing.

Usage fragment · Supply the application values shown below.

```tsx
<div role="status" aria-label="Loading conversations">
  <Skeleton variant="conversations" rows={6} />
</div>
```

### Card

Shows card with Skeleton. Use it for page, panel and list loading — shape it like the content that will appear.

Usage fragment · Supply the application values shown below.

```tsx
<Skeleton variant="card" />
```

### Table rows

A shared header and four cells per row. DataTable loading retains the real column geometry.

Usage fragment · Supply the application values shown below.

```tsx
<Skeleton variant="table" rows={3} columns={4} />
```

### Stat

Shows stat with Skeleton. Use it for page, panel and list loading — shape it like the content that will appear.

Usage fragment · Supply the application values shown below.

```tsx
<Skeleton variant="stat" />
```

## Tokens

- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [Spinner](https://kit.revido.co/components/spinner.md)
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
      "type": "string",
      "enum": [
        "block",
        "list",
        "conversations",
        "table",
        "card",
        "stat"
      ],
      "description": "Shape matching the loaded content.",
      "default": "block"
    },
    "rows": {
      "type": "number",
      "description": "Number of placeholder rows for list, conversations and table presets.",
      "default": 3
    },
    "columns": {
      "type": "number",
      "description": "Number of equally sized cells for the table preset.",
      "default": 4
    },
    "children": {
      "x-kit": "node"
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
  "x-kit-aria": true
}
```

## Candidates

- `skeleton/card` — Shows card with Skeleton. Use it for page, panel and list loading — shape it like the content that will appear.
- `skeleton/table-rows` — A shared header and four cells per row. DataTable loading retains the real column geometry.
- `skeleton/stat` — Shows stat with Skeleton. Use it for page, panel and list loading — shape it like the content that will appear.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

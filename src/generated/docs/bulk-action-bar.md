# BulkActionBar

> Floating bar for acting on selected rows: count, Clear, visible actions and a ⋯ overflow menu.

- Status: **beta**
- Category: Actions
- Import: `import { BulkActionBar } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/bulk-action-bar

Floating bar for acting on selected rows: fixed to the bottom centre of the
viewport, with the selection count, a Clear control, the visible actions and
a ⋯ menu for the rest. It enters and leaves with a short fade (none under
reduced motion), sits under dialogs and drawers, and publishes its height so
the scroll container can reserve room with `useBulkActionBarInset()`. At
phone width Clear shrinks to an icon button and the actions wrap.

Use for list or table selections. Not for one row's actions (use a row Menu)
or for page-level primary actions (use PageHeader actions).

## When to use

- A list or table where rows can be selected and acted on together.

## When not to use

- One row's actions — use a row Menu.
- Page-level primary actions — use PageHeader actions.

## Keyboard

- Tab — move through Clear, the actions and the ⋯ menu
- Enter / Space — run the focused action

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `count` (required) | `number` |  | Number of selected rows. The bar is open while this is above 0, unless `isOpen` says otherwise. |
| `onClear` (required) | `() => void` |  | Clears the selection. |
| `actions` | `ReactNode` |  | The visible actions: `Button`s. Keep to two or three; put the rest in `overflowActions`. |
| `aria-label` | `string` | `"Bulk actions"` | Accessible name of the bar. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `isOpen` | `boolean` |  | Controlled visibility. Defaults to `count > 0`. |
| `overflowActions` | `ReactNode` |  | `MenuItem`s for the ⋯ menu. The menu button only shows when this is set. |

## Sample

Short and complete, with made-up data.

```tsx
"use client";

import { BulkActionBar, Button } from "@revido/kit";
import { useState } from "react";

export function Example() {
  const [count, setCount] = useState(3);

  return (
    <BulkActionBar count={count} onClear={() => setCount(0)} actions={<Button size="sm">Archive</Button>} />
  );
}
```

## Examples

### With a selection

Visible actions plus an overflow menu. Pass `useBulkActionBarInset()` as the scroll container's style so the last row stays visible.

Usage fragment · Supply the application values shown below.

```tsx
<div style={useBulkActionBarInset()}>…rows…</div>
<BulkActionBar count={selected.length} onClear={clear} actions={<Button size="sm">Archive</Button>} overflowActions={<MenuItem>Delete</MenuItem>} />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--radius-card` — Cards and panels. (0.75rem)

## Related

- [DataTable](https://kit.revido.co/components/data-table.md)
- [Pagination](https://kit.revido.co/components/pagination.md)
- [Menu](https://kit.revido.co/components/menu.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `actions`, `overflowActions`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "count": {
      "type": "number",
      "description": "Number of selected rows. The bar is open while this is above 0, unless `isOpen` says otherwise."
    },
    "actions": {
      "x-kit": "node",
      "description": "The visible actions: `Button`s. Keep to two or three; put the rest in `overflowActions`."
    },
    "overflowActions": {
      "x-kit": "node",
      "description": "`MenuItem`s for the ⋯ menu. The menu button only shows when this is set."
    },
    "isOpen": {
      "type": "boolean",
      "description": "Controlled visibility. Defaults to `count > 0`."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "count"
  ]
}
```

### Events

```json
[
  {
    "name": "onClear",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `bulk-action-bar/sample` — A short, complete BulkActionBar.

## Unsupported props

- `ref` — DOM escape hatch or mounted reference; not settable.
- `onClear` — Event handler; use component events/actions with an app binding.

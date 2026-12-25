# CursorPagination

> Previous/next navigation for opaque cursor windows without a known total.

- Status: **stable**
- Category: Navigation
- Import: `import { CursorPagination } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/cursor-pagination

Previous/next navigation for opaque cursor windows without a known total.
The app owns cursors, history and the summary. Use Pagination for counted
pages; this footer intentionally shows no page numbers or size picker.

## When to use

- Use CursorPagination in Pagination.

## When not to use

- Use Pagination for the full pattern.

## Keyboard

- Tab — focus page controls
- Enter / Space — change pages
- Arrow keys — choose rows per page in the Select

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `hasNext` (required) | `boolean` |  | There is a later page; turns the next button on. |
| `hasPrevious` (required) | `boolean` |  | There is an earlier page; turns the previous button on. |
| `onNext` (required) | `() => void` |  | Called for the next page. |
| `onPrevious` (required) | `() => void` |  | Called for the previous page. |
| `isPending` | `boolean` | `false` | Disable navigation while the next result window is loading. |
| `nextLabel` | `string` | `"Next results"` | Accessible name of the next button. |
| `previousLabel` | `string` | `"Previous results"` | Accessible name of the previous button. |
| `summary` | `ReactNode` |  | App-owned window summary; no total or page count is inferred. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Pagination](https://kit.revido.co/components/pagination.md) for the complete composition.

## Examples

### Cursor windows

Shows CursorPagination in the Pagination pattern. Use it when composing that part of Pagination.

Usage fragment · Supply the application values shown below.

```tsx
<CursorPagination hasPrevious={history.length > 0} hasNext={result.hasMore} onPrevious={loadPrevious} onNext={loadNext} isPending={pending} summary={`${rows.length} gaps in this window`} previousLabel="Previous gaps" nextLabel="Next gaps" />
```

## Tokens

- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--radius-button` — Buttons, icon buttons, segmented tabs and button toolbars. A full pill unless the theme sets radius.button. (9999px)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [DataTable](https://kit.revido.co/components/data-table.md)
- [Select](https://kit.revido.co/components/select.md)
- [Button](https://kit.revido.co/components/button.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `summary`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "hasPrevious": {
      "type": "boolean",
      "description": "There is an earlier page; turns the previous button on."
    },
    "hasNext": {
      "type": "boolean",
      "description": "There is a later page; turns the next button on."
    },
    "isPending": {
      "type": "boolean",
      "description": "Disable navigation while the next result window is loading.",
      "default": false
    },
    "summary": {
      "x-kit": "node",
      "description": "App-owned window summary; no total or page count is inferred."
    },
    "previousLabel": {
      "type": "string",
      "description": "Accessible name of the previous button.",
      "default": "Previous results"
    },
    "nextLabel": {
      "type": "string",
      "description": "Accessible name of the next button.",
      "default": "Next results"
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
  "x-kit-aria": true,
  "required": [
    "hasPrevious",
    "hasNext"
  ]
}
```

### Events

```json
[
  {
    "name": "onPrevious",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onNext",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `cursor-pagination/numbered-pages` — Shows numbered pages with Pagination. Use it for finite result sets in tables and lists. (documented: Prop page is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPrevious` — Event handlers are not settable props; use component events/actions with an app binding.
- `onNext` — Event handlers are not settable props; use component events/actions with an app binding.

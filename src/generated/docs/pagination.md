# Pagination

> A shared table and list footer with a range, page numbers and container-aware compact navigation.

- Status: **stable**
- Category: Navigation
- Import: `import { Pagination, CursorPagination } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/pagination

A shared footer for paginated tables and lists: range or selection at the
left, compact page controls at the right. Hides when there is only one
page, no selection and no size picker. Container queries collapse numbers to page / count.

Use for finite result sets, rather than infinite scrolling. Pages are
one-based; controlled owners should update page and pageSize together.
Buttons and the size Select support Tab, Enter / Space and arrow keys.

## When to use

- Finite result sets in tables and lists.
- Server pagination with a known total.

## When not to use

- Infinite scrolling without a known total.

## Keyboard

- Tab — focus page controls
- Enter / Space — change pages
- Arrow keys — choose rows per page in the Select

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `total` (required) | `number` |  | Total items across every page. |
| `compact` | `boolean` | `false` | Always use ‹ page / count ›; otherwise compact at narrow container widths. |
| `defaultPage` | `number` | `1` | Initial page when uncontrolled. |
| `itemLabel` | `string` | `"rows"` | Plural noun used in the range summary. |
| `onClearSelection` | `(() => void)` |  | Handle clear Selection from the pagination; provide it when the application needs to respond to that interaction. |
| `onPageChange` | `((page: number) => void)` |  | Handle page Change from the pagination; provide it when the application needs to respond to that interaction. |
| `onPageSizeChange` | `((pageSize: number) => void)` |  | Called before onPageChange(1) when the size changes. |
| `onPaginationChange` | `((pagination: { page: number; pageSize: number; }) => void)` |  | Atomic page/size update for URL state. Use instead of separate callbacks. |
| `page` | `number` |  | Current page, starting at one (controlled). |
| `pageSize` | `number` |  | Rows per page. Omit for an internally managed size of ten. |
| `pageSizeOptions` | `number[]` |  | Shows a Kit Select when supplied. |
| `selectedCount` | `number` | `0` | Replaces the range with the selection count when greater than zero. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Numbered pages

Shows numbered pages with Pagination. Use it for finite result sets in tables and lists.

Usage fragment · Supply the application values shown below.

```tsx
<Pagination total={120} page={page} onPageChange={setPage} pageSize={pageSize} onPageSizeChange={setPageSize} pageSizeOptions={[10, 25, 50]} itemLabel="tasks" />
```

### Compact

Shows compact with Pagination. Use it for finite result sets in tables and lists.

Usage fragment · Supply the application values shown below.

```tsx
<Pagination total={50} defaultPage={2} compact itemLabel="tasks" />
```

### Selection

Shows selection with Pagination. Use it for finite result sets in tables and lists.

Usage fragment · Supply the application values shown below.

```tsx
<Pagination total={50} selectedCount={selected.length} onClearSelection={() => setSelected([])} />
```

### One URL update

Use the atomic callback when page and pageSize share URL state; preserve other query parameters.

Usage fragment · Supply the application values shown below.

```tsx
<Pagination total={total} page={page} pageSize={pageSize} pageSizeOptions={[10, 25, 50]}
  onPaginationChange={(next) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(next.page));
    params.set("pageSize", String(next.pageSize));
    replaceUrl(params.toString());
  }} />
```

### Cursor windows

Only the application knows cursor availability; no page count is inferred. Pending disables both controls.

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

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "total": {
      "type": "number",
      "description": "Total items across every page."
    },
    "page": {
      "type": "number",
      "description": "Current page, starting at one (controlled)."
    },
    "defaultPage": {
      "type": "number",
      "description": "Initial page when uncontrolled.",
      "default": 1
    },
    "pageSize": {
      "type": "number",
      "description": "Rows per page. Omit for an internally managed size of ten."
    },
    "pageSizeOptions": {
      "type": "array",
      "items": {
        "type": "number"
      },
      "description": "Shows a Kit Select when supplied."
    },
    "itemLabel": {
      "type": "string",
      "description": "Plural noun used in the range summary.",
      "default": "rows"
    },
    "selectedCount": {
      "type": "number",
      "description": "Replaces the range with the selection count when greater than zero.",
      "default": 0
    },
    "compact": {
      "type": "boolean",
      "description": "Always use ‹ page / count ›; otherwise compact at narrow container widths.",
      "default": false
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
    "total"
  ]
}
```

### Events

```json
[
  {
    "name": "onPageChange",
    "payload": {
      "type": "number"
    }
  },
  {
    "name": "onPageSizeChange",
    "payload": {
      "type": "number"
    }
  },
  {
    "name": "onPaginationChange",
    "payload": {
      "type": "object",
      "properties": {
        "page": {
          "type": "number"
        },
        "pageSize": {
          "type": "number"
        }
      },
      "required": [
        "page",
        "pageSize"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onClearSelection",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `pagination/compact` — Shows compact with Pagination. Use it for finite result sets in tables and lists.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPageChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPageSizeChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPaginationChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onClearSelection` — Event handlers are not settable props; use component events/actions with an app binding.

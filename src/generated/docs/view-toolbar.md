# ViewToolbar

> The single row under a list page's title bar: search, Filter and Display together on the left; optional trailing extras on the right.

- Status: **stable**
- Category: Layout
- Import: `import { ViewToolbar } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/view-toolbar

The one row under a list page's title bar that controls what the list
shows and how: search, Filter and the Display control (layout, grouping,
ordering) together on the left. Every list page uses it, so these controls
are always in the same place.

Page anatomy: top bar (title + count, page actions) → **ViewToolbar** →
optional summary line (domain metrics, never the item count) → content.

Slots: `children` (search + Filter) → `display` (Display, right next to
Filter) → `actions` (optional trailing extras, right edge) → `filters`
(active chips, own full-width line while filters apply). Page actions such
as "New deal" belong in the top bar, and this is not a keyboard `Toolbar`
(it holds a text field, so arrow keys stay with the input).

## When to use

- Every list or board page — the view switch then sits in the same place everywhere.
- Search, Filter and one DisplayOptions (layout, grouping, ordering) as one cluster on the left, with active chips on their own line below.
- A toolbar-level extra such as Export goes in `actions` and stays on the end edge.

## When not to use

- Page actions like “New deal” — they belong in the top bar.
- Editor formatting rows or icon toolbars that need arrow-key navigation — use Toolbar.
- Repeating the item count — that's the count badge next to the title.

## Keyboard

- Tab moves through the supplied search, filter, display and action controls. Each child retains its own Enter, Space and arrow-key behaviour.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` (required) | `string` |  | Names the toolbar for assistive tech, e.g. "Deal filters". |
| `actions` | `ReactNode` |  | Trailing extras on the same line, pushed to the right edge: toolbar-level actions that are not about the view itself (Export, Refresh, "Log time"). Never wraps. Omit it on most pages — page actions belong in `PageHeader`. |
| `children` | `ReactNode` |  | Start: search and the Filter button. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `display` | `ReactNode` |  | The view control: one `DisplayOptions` (layout, grouping, ordering, properties, options). Sits right after the Filter button — Filter and Display are one cluster on the left — and never wraps apart from it. |
| `filters` | `ReactNode` |  | Active filters (`FilterChips`): their own line under the toolbar, across its whole width. Renders nothing when empty. |

## Examples

### List page toolbar

Resize the window: active filter chips get their own full-width line; Filter and Display stay side by side on the start (Display is icon only below sm).

Usage fragment · Supply the application values shown below.

```tsx
<ViewToolbar
  aria-label="Deal filters"
  filters={<FilterChips fields={fields} value={filters} onChange={setFilters} />}
  display={<DisplayOptions layouts={layouts} orderings={orderings} value={display} defaultValue={defaults} onChange={setDisplay} />}
>
  <SearchField aria-label="Search deals" value={query} onChange={setQuery} className="min-w-(--size-step-32) flex-1 basis-48 sm:max-w-sm" />
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
</ViewToolbar>
```

### Without filters applied

Shows without filters applied with ViewToolbar. Use it for every list or board page — the view switch then sits in the same place everywhere.

Usage fragment · Supply the application values shown below.

```tsx
<ViewToolbar aria-label="Task filters" display={<DisplayOptions layouts={layouts} value={display} defaultValue={defaults} onChange={setDisplay} />}>
  <SearchField aria-label="Search tasks" value={query} onChange={setQuery} />
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
</ViewToolbar>
```

### With a trailing extra

`actions` is for toolbar-level extras (Export, Refresh) — they stay on the end while Filter and Display stay together on the left.

Usage fragment · Supply the application values shown below.

```tsx
<ViewToolbar
  aria-label="Task filters"
  display={<DisplayOptions layouts={layouts} value={display} defaultValue={defaults} onChange={setDisplay} />}
  actions={<Button size="sm" variant="ghost"><Download /> Export</Button>}
>
  <SearchField aria-label="Search tasks" value={query} onChange={setQuery} />
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
</ViewToolbar>
```

### Search only

Start with a search field and add filters or display options once the list needs them.

Usage fragment · Supply the application values shown below.

```tsx
<ViewToolbar aria-label="Invoice list controls">
  <SearchField aria-label="Search invoices" placeholder="Search invoices" />
</ViewToolbar>
```

## Tokens

- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [DisplayOptions](https://kit.revido.co/components/display-options.md)
- [FilterBar](https://kit.revido.co/components/filter-bar.md)
- [SearchField](https://kit.revido.co/components/search-field.md)
- [Toolbar](https://kit.revido.co/components/toolbar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`, `display`, `actions`, `filters`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node",
      "description": "Start: search and the Filter button."
    },
    "display": {
      "x-kit": "node",
      "description": "The view control: one `DisplayOptions` (layout, grouping, ordering,\nproperties, options). Sits right after the Filter button — Filter and\nDisplay are one cluster on the left — and never wraps apart from it."
    },
    "actions": {
      "x-kit": "node",
      "description": "Trailing extras on the same line, pushed to the right edge: toolbar-level\nactions that are not about the view itself (Export, Refresh, \"Log time\").\nNever wraps. Omit it on most pages — page actions belong in `PageHeader`."
    },
    "filters": {
      "x-kit": "node",
      "description": "Active filters (`FilterChips`): their own line under the toolbar, across\nits whole width. Renders nothing when empty."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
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
    "aria-label"
  ]
}
```

## Candidates

- `view-toolbar/search-only` — Start with a search field and add filters or display options once the list needs them.

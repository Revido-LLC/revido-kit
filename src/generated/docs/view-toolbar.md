# ViewToolbar

> The single row under a list page's title bar: search and filters left, view switch and display options right.

- Status: **stable**
- Category: Layout
- Import: `import { ViewToolbar } from "@revido-llc/kit";`
- Live docs: /design/components/view-toolbar

The one row under a list page's title bar that controls what the list
shows and how: search and filters on the left, the Display control (layout,
grouping, ordering) on the right. Every list page uses it, so these controls
are always in the same place.

Page anatomy: top bar (title + count, page actions) → **ViewToolbar** →
optional summary line (domain metrics, never the item count) → content.

Line 1: search + Filter, then the Display control pushed to the right edge.
Line 2 (only while filters apply): the active filter chips across the full
width — never squeezed beside the Display control. Not for page actions such
as "New deal" (they belong in the top bar) and not a keyboard `Toolbar`
(it holds a text field, so arrow keys stay with the input).

## When to use

- Every list or board page — the view switch then sits in the same place everywhere.
- Search + Filter (+ active chips) on the left, one DisplayOptions (layout, grouping, ordering) on the right.

## When not to use

- Page actions like “New deal” — they belong in the top bar.
- Editor formatting rows or icon toolbars that need arrow-key navigation — use Toolbar.
- Repeating the item count — that's the count badge next to the title.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` (required) | `string` |  | Names the toolbar for assistive tech, e.g. "Deal filters". |
| `actions` | `ReactNode` |  | End: how the list is shown — one `DisplayOptions` (layout, grouping, ordering, properties, options). Never wraps; stays top-right at every width. |
| `children` | `ReactNode` |  | Start: search and the Filter button. |
| `className` | `string` |  |  |
| `filters` | `ReactNode` |  | Active filters (`FilterChips`): their own line under the toolbar, across its whole width. Renders nothing when empty. |

## Examples

### List page toolbar

Resize the window: active filter chips get their own full-width line; Display stays top-right (icon only below sm).

```tsx
<ViewToolbar
  aria-label="Deal filters"
  filters={<FilterChips fields={fields} value={filters} onChange={setFilters} />}
  actions={<DisplayOptions layouts={layouts} orderings={orderings} value={display} defaultValue={defaults} onChange={setDisplay} />}
>
  <SearchField aria-label="Search deals" value={query} onChange={setQuery} className="min-w-32 flex-1 basis-48 sm:max-w-sm" />
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
</ViewToolbar>
```

### Without filters applied

```tsx
<ViewToolbar aria-label="Task filters" actions={<DisplayOptions layouts={layouts} value={display} defaultValue={defaults} onChange={setDisplay} />}>
  <SearchField aria-label="Search tasks" value={query} onChange={setQuery} />
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
</ViewToolbar>
```

## Tokens

- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [DisplayOptions](/design/components/display-options.md)
- [FilterBar](/design/components/filter-bar.md)
- [SearchField](/design/components/search-field.md)
- [Toolbar](/design/components/toolbar.md)

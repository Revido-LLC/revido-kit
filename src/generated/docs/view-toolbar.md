# ViewToolbar

> The single row under a list page's title bar: search and filters left, view switch and display options right.

- Status: **stable**
- Category: Layout
- Import: `import { ViewToolbar } from "@revido-llc/kit";`
- Live docs: /design/components/view-toolbar

The one row under a list page's title bar that controls what the list
shows and how: search and filters on the left, the view switch and display
options on the right. Every list page uses it, so the view switch is always
in the same place.

Page anatomy: top bar (title + count, page actions) → **ViewToolbar** →
optional summary line (domain metrics, never the item count) → content.

Only the start group wraps (active filter chips flow onto extra lines); the
end group keeps its size beside the first line. Not for page actions such
as "New deal" (they belong in the top bar) and not a keyboard `Toolbar`
(it holds a text field, so arrow keys stay with the input).

## When to use

- Every list or board page — the view switch then sits in the same place everywhere.
- Search + Filter (+ active chips) on the left, SegmentedControl (hideLabelsBelow="sm") and a ⋯ / display menu on the right.

## When not to use

- Page actions like “New deal” — they belong in the top bar.
- Editor formatting rows or icon toolbars that need arrow-key navigation — use Toolbar.
- Repeating the item count — that's the count badge next to the title.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` (required) | `string` |  | Names the toolbar for assistive tech, e.g. "Deal filters". |
| `actions` | `ReactNode` |  | End: how the list is shown — view switch (`SegmentedControl` with `hideLabelsBelow="sm"`), display options, a ⋯ menu. Never wraps; stays top-right at every width. |
| `children` | `ReactNode` |  | Start: search, Filter (+ its active chips), sort. Wraps onto more lines when needed. |
| `className` | `string` |  |  |

## Examples

### List page toolbar

Resize the window: active filter chips wrap inside the start group; the view switch and ⋯ stay top-right and lose their labels below sm.

```tsx
<ViewToolbar
  aria-label="Deal filters"
  actions={<>
    <SegmentedControl aria-label="Deal view" size="sm" hideLabelsBelow="sm" value={view} onChange={setView} options={views} />
    <Button variant="outline" size="icon-sm" aria-label="View options"><MoreHorizontal /></Button>
  </>}
>
  <SearchField aria-label="Search deals" value={query} onChange={setQuery} className="min-w-32 flex-1 basis-48 sm:max-w-sm" />
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
  <FilterChips fields={fields} value={filters} onChange={setFilters} />
</ViewToolbar>
```

### Without filters applied

```tsx
<ViewToolbar aria-label="Task filters" actions={<SegmentedControl aria-label="Task view" size="sm" hideLabelsBelow="sm" value={view} onChange={setView} options={views} />}>
  <SearchField aria-label="Search tasks" value={query} onChange={setQuery} />
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
</ViewToolbar>
```

## Tokens

- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [SegmentedControl](/design/components/segmented-control.md)
- [FilterBar](/design/components/filter-bar.md)
- [SearchField](/design/components/search-field.md)
- [DisplayOptions](/design/components/display-options.md)
- [Toolbar](/design/components/toolbar.md)

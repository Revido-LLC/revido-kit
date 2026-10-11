# FilterBar

> Linear-style filtering: Filter → field → values; active filters become editable chips with is / is not and Clear filters.

- Status: **stable**
- Category: Navigation
- Import: `import { FilterBar, FilterButton, FilterChips, isFilterActive } from "@revido-llc/kit";`
- Live docs: /design/components/filter-bar

Linear-style filtering for lists and boards: **Filter** opens a searchable
list of fields → pick values (with counts; several = "is any of"); typing
also matches values across fields. Each active field becomes a chip —
field · operator (is / is not) · values · remove — and **Clear filters**
resets them.

Controlled and app-agnostic: you own `value` (store it in the URL) and
apply it to your data. `FilterBar` lays the trigger and chips out inline;
in a view toolbar use `FilterButton` there and `FilterChips` on the row
below. Not for a single on/off toggle (Switch / segmented Tabs) or free-text
search (SearchField).

## When to use

- Narrowing a list or board by properties (status, assignee, priority…).
- In a view toolbar: FilterButton in the bar, FilterChips on the row below.

## When not to use

- Free-text search — use SearchField.
- A single on/off condition — use a Switch or segmented Tabs.
- Ordering or layout — use SortMenu and DisplayOptions.

## Keyboard

- Enter / Space on Filter — open the field list (type to search fields and values)
- Arrow keys + Enter — choose a field, then toggle values
- Backspace in an empty search — back to fields
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `fields` (required) | `readonly FilterField[]` |  |  |
| `onChange` (required) | `(next: FilterValue) => void` |  |  |
| `value` (required) | `FilterValue` |  | Active filters (controlled). Keep it in the URL so views are shareable. |
| `className` | `string` |  |  |
| `label` | `string` | `"Filter"` | Trigger label. Default "Filter". |

## Examples

### View toolbar (filter · sort · display · reset)

The full pattern on live data. Applied filters show as chips under the bar; a changed sort or display turns its button cobalt; Reset view appears once anything differs from the defaults.

```tsx
<Toolbar aria-label="View controls">
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
  <SortMenu options={sorts} value={sort} defaultValue={DEFAULT_SORT} onChange={setSort} />
  <ToolbarSeparator />
  <DisplayOptions … value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />
</Toolbar>
{modified ? <Button variant="ghost" size="xs" onPress={resetView}><RotateCcw /> Reset view</Button> : null}
<FilterChips fields={fields} value={filters} onChange={setFilters} />
```

### Nothing applied

Plain outlined buttons and no chip row: the default view.

```tsx
<FilterButton fields={fields} value={{}} onChange={setFilters} />
```

### Inline bar

FilterBar = trigger + chips on one wrapping row, for compact headers.

```tsx
<FilterBar fields={fields} value={filters} onChange={setFilters} />
```

## Tokens

- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [SortMenu](/design/components/sort-menu.md)
- [DisplayOptions](/design/components/display-options.md)
- [Toolbar](/design/components/toolbar.md)
- [Command](/design/components/command.md)

# SortMenu

> Order a list by a field and direction; the button shows the applied sort and offers Reset to default.

- Status: **beta**
- Category: Navigation
- Import: `import { SortMenu } from "@revido-llc/kit";`
- Live docs: /design/components/sort-menu

Order a list: pick a field and a direction. The button stays a quiet
**Sort** while the default order applies; once changed it turns cobalt and
reads "Updated ↓", and the menu offers **Reset to default**.

Controlled — keep `value` in the URL next to filters. Put it in the view
`Toolbar` after the filter trigger. Not for column-header sorting in a data
table (the table owns that).

## When to use

- Ordering lists and boards from a view toolbar, next to FilterButton.

## When not to use

- List pages with a Display control — ordering lives in DisplayOptions (one control for layout, grouping and ordering).
- Column-header sorting in a data table — the table owns it.

## Keyboard

- Enter / Space — open
- Arrow keys + Enter — choose field or direction
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `defaultValue` (required) | `SortValue` |  | The view's default order: the button shows the sort only when it differs, and "Reset" returns here. |
| `onChange` (required) | `(next: SortValue) => void` |  |  |
| `options` (required) | `readonly SortOption[]` |  |  |
| `value` (required) | `SortValue` |  |  |
| `className` | `string` |  |  |
| `label` | `string` | `"Sort"` |  |

## Examples

### Default vs applied

A quiet “Sort” on the default order; “Priority ↓” in cobalt once changed.

```tsx
<SortMenu options={options} value={sort} defaultValue={DEFAULT_SORT} onChange={setSort} />
```

### In the view toolbar

Change the order and watch the list and the button follow.

```tsx
<Toolbar aria-label="View controls">
  <FilterButton … />
  <SortMenu … />
</Toolbar>
```

## Tokens

- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))

## Related

- [FilterBar](/design/components/filter-bar.md)
- [DisplayOptions](/design/components/display-options.md)
- [Toolbar](/design/components/toolbar.md)

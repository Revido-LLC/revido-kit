# DisplayOptions

> How a list looks: grouping, empty groups and visible row properties; a dot marks a customised view.

- Status: **beta**
- Category: Navigation
- Import: `import { DisplayOptions } from "@revido-llc/kit";`
- Live docs: /design/components/display-options

How a list looks, Linear-style, in the same two-pane layout as the filter
picker: sections on the left (Grouping, Properties) with their current
setting, the highlighted section's choices on the right. The **Display**
button turns cobalt with a dot once anything differs from the view's
defaults; the footer offers **Reset to default**.

Controlled — persist `value` per view (cookie / user settings). Put it last
in the view `Toolbar`. Sorting is `SortMenu`; filtering is `FilterButton`.

## When to use

- The Display control at the end of a view toolbar (lists, boards).

## When not to use

- Ordering — use SortMenu.
- Filtering — use FilterBar.
- App-wide preferences — put them in settings.

## Keyboard

- Enter / Space — open
- Tab — move through grouping, switches and property pills
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `defaultValue` (required) | `DisplayValue` |  | The view's defaults: the button shows a dot when customised, and "Reset" returns here. |
| `onChange` (required) | `(next: DisplayValue) => void` |  |  |
| `properties` (required) | `readonly DisplayChoice[]` |  | Row / card properties the user can show or hide. |
| `value` (required) | `DisplayValue` |  |  |
| `className` | `string` |  |  |
| `groupOptions` | `readonly DisplayChoice[]` |  | Fields a list can be grouped by ("No grouping" is always offered). |
| `label` | `string` | `"Display"` |  |

## Examples

### Default vs customised

The dot and cobalt tint say the view no longer matches its defaults.

```tsx
<DisplayOptions … value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />
```

### In the view toolbar

Group by assignee, hide properties, show empty groups — the list follows.

```tsx
<DisplayOptions groupOptions={groups} properties={properties} value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />
```

## Tokens

- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--secondary` — Secondary (neutral) control fill. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))

## Related

- [SortMenu](/design/components/sort-menu.md)
- [FilterBar](/design/components/filter-bar.md)
- [Toolbar](/design/components/toolbar.md)

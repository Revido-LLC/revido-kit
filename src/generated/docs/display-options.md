# DisplayOptions

> Everything about how a list looks in one control: layout (Board / List), grouping, ordering, visible properties and options; a dot marks a customised view.

- Status: **stable**
- Category: Navigation
- Import: `import { DisplayOptions } from "@revido-llc/kit";`
- Live docs: /design/components/display-options

Everything about how a list looks, in one place (Linear's Display): the
**layout** (Board / List) across the top, then sections on the left —
Grouping, Ordering, Properties, Options — each with its current setting,
and the highlighted section's choices on the right. Pass only what the view
supports; missing sections don't show. The **Display** button turns cobalt
with a dot once anything differs from the view's defaults; the footer
offers **Reset to default**.

Controlled — persist `value` per view (URL / cookie / user settings). Put it
last in the `ViewToolbar` actions. Filtering is `FilterButton`.

## When to use

- The single Display control at the end of every list page's ViewToolbar — layout, grouping and ordering live here, not in separate buttons.

## When not to use

- Filtering — use FilterBar.
- App-wide preferences — put them in settings.
- A view switch that is the page's main control (calendar Day / Week) — use SegmentedControl.

## Keyboard

- Enter / Space — open
- Tab — move through grouping, switches and property pills
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `defaultValue` (required) | `DisplayValue` |  | The view's defaults: the button shows a dot when customised, and "Reset" returns here. |
| `onChange` (required) | `(next: DisplayValue) => void` |  |  |
| `value` (required) | `DisplayValue` |  |  |
| `className` | `string` |  |  |
| `groupOptions` | `readonly DisplayChoice[]` |  | Fields a list can be grouped by ("No grouping" is always offered). |
| `label` | `string` | `"Display"` |  |
| `layouts` | `readonly DisplayChoice[]` |  | Layouts of the same data (Board / List): a segment across the top of the panel. |
| `orderings` | `readonly DisplayChoice[]` |  | Fields a list can be ordered by; the direction is chosen under the list. |
| `properties` | `readonly DisplayChoice[]` | `[]` | Row / card properties the user can show or hide. |
| `toggles` | `readonly DisplayChoice[]` |  | On/off view options, e.g. "Show archived". |

## Examples

### Layout, grouping, ordering and options

One Display control for a list page: Board / List across the top, then Grouping, Ordering (with direction), Properties and Options.

```tsx
<DisplayOptions
  layouts={[{ id: "board", label: "Board", icon: <LayoutGrid /> }, { id: "list", label: "List", icon: <List /> }]}
  groupOptions={groups}
  orderings={[{ id: "updated", label: "Updated" }, { id: "value", label: "Value" }]}
  properties={properties}
  toggles={[{ id: "archived", label: "Show archived" }]}
  value={display}
  defaultValue={defaults}
  onChange={setDisplay}
/>
```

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

- [ViewToolbar](/design/components/view-toolbar.md)
- [FilterBar](/design/components/filter-bar.md)
- [SegmentedControl](/design/components/segmented-control.md)

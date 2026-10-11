# SegmentedControl

> An exclusive pill switcher for alternate presentations of the same data. Same look and sliding pill as Tabs, but a radiogroup with no panels.

- Status: **stable**
- Category: Navigation
- Import: `import { SegmentedControl } from "@revido-llc/kit";`
- Live docs: /design/components/segmented-control

An exclusive switch for how the same data is shown: Board/List, Day/Week/Month,
or chart type. Use Tabs when each choice owns a panel of content, Switch for on/off,
and Select when there are more than about five choices. Arrow keys move
between choices; Space and Enter select the focused choice.

## When to use

- Switching Board and List views of one collection.
- Switching a calendar period or chart type.

## When not to use

- Switching sections that own their own content (tabpanels) — use Tabs.
- Turning a setting on or off — use Switch.
- More than about five choices — use Select.

## Keyboard

- ArrowLeft / ArrowRight — move focus
- Space / Enter — select focused option

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` (required) | `string` |  |  |
| `onChange` (required) | `(value: T) => void` |  |  |
| `options` (required) | `readonly SegmentedControlOption<T>[]` |  |  |
| `value` (required) | `T` |  |  |
| `className` | `string` |  |  |
| `hideLabelsBelow` | `"sm" \| "md"` |  | Hide the labels visually below this breakpoint (icons stay; the label stays the accessible name). For view switches in tight toolbars on small screens. Every option needs an `icon`. |
| `iconOnly` | `boolean` | `false` |  |
| `size` | `"sm" \| "md"` | `"md"` |  |

## Examples

### View switcher

```tsx
<SegmentedControl aria-label="Project view" value={view} onChange={setView} options={[{ value: "board", label: "Board", icon: <LayoutGrid /> }, { value: "list", label: "List", icon: <List /> }]} />
```

### Sizes

```tsx
<SegmentedControl aria-label="View" size="sm" value={view} onChange={setView} options={viewOptions} />
```

### Icon only

```tsx
<SegmentedControl aria-label="Project view" iconOnly value={view} onChange={setView} options={viewOptions} />
```

### Compact on small screens

Labels hide below sm (icons stay; the label is still the accessible name) — for view switches in a ViewToolbar.

```tsx
<SegmentedControl aria-label="Project view" hideLabelsBelow="sm" value={view} onChange={setView} options={viewOptions} />
```

### Text only

```tsx
<SegmentedControl aria-label="Calendar period" value={period} onChange={setPeriod} options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--shadow-card` — Card elevation. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark none)
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)

## Related

- [Tabs](/design/components/tabs.md)
- [Switch](/design/components/switch.md)
- [Select](/design/components/select.md)

# ProgressPill

> Compact tabular percentage and progress track with detail available on hover or focus.

- Status: **beta**
- Category: Feedback
- Import: `import { ProgressPill } from "@revido-llc/kit";`
- Live docs: /design/components/progress-pill

Small, tabular percentage with a progress track for a record property bar.
Optional detail appears in a tooltip on hover or focus. Use for known
completion; omit when there is no scope, and use Spinner for pending actions.

## When to use

- Known completion at the end of a record's property bar.

## When not to use

- Unknown scope — show No scope yet.
- Pending button actions — use Spinner.

## Keyboard

- Tab — focus to read detail
- Escape — dismiss detail

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` (required) | `number` |  | Progress from 0 to 100; out-of-range values are clamped. |
| `className` | `string` |  |  |
| `detail` | `ReactNode` |  |  |
| `label` | `string` | `"Progress"` | Accessible name. |
| `tone` | `"primary" \| "success" \| "warning"` | `"primary"` |  |

## Examples

### Tones

```tsx
<ProgressPill value={42} detail="5 of 12 features done" />
<ProgressPill value={100} tone="success" detail="All 12 features done" />
```

### Zero and complete

```tsx
<ProgressPill value={0} />
<ProgressPill value={100} />
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 8%) / dark oklch(1 0 75 / 10%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--primary` — Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--success` — success text, icons and solid fills (AA on surfaces). (oklch(0.5 0.13 150) / dark oklch(0.79 0.13 150))
- `--warning` — warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [PropertySelect](/design/components/property-select.md)
- [Tooltip](/design/components/tooltip.md)

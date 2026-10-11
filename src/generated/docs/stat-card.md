# StatCard

> Labelled metric on a Card — pipeline totals, forecast, overdue counts.

- Status: **beta**
- Category: Data display
- Import: `import { StatCard } from "@revido-llc/kit";`
- Live docs: /design/components/stat-card

A single labelled metric on a Card surface — pipeline totals, forecast,
overdue counts. Use in a `PageSummary` row or a metrics strip; not for
interactive cards (use `Card variant="interactive"`).

## When to use

- PageSummary metrics, dashboard KPI strips, report headlines.

## When not to use

- Interactive cards that open a record — use Card variant="interactive".
- Long prose or lists — StatCard is for one number.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `ReactNode` |  | Metric label (e.g. “Pipeline”). |
| `value` (required) | `ReactNode` |  | The number or short value — use tabular numerals via the default styles. |
| `detail` | `ReactNode` |  | Optional context under the value (period, unit, delta). |
| `icon` | `ComponentType<{ className?: string; "aria-hidden"?: boolean; }>` |  | Optional leading icon next to the label. |
| `sublabel` | `ReactNode` |  | **Deprecated:** Prefer `detail`.. |
| `valueClassName` | `string` |  | Extra classes on the value (e.g. `text-success`). |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  |  |

## Examples

### Metrics row

```tsx
<StatCard label="Pipeline" value="$128k" detail="12 open" />
<StatCard label="Won (MTD)" value="$42k" detail="+8%" valueClassName="text-success" />
```

## Tokens

- `--card` — shadcn alias of background-raised for Card. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--radius-card` — Cards and panels. (0.5rem)
- `--shadow-card` — Card elevation. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark none)

## Related

- [Card](/design/components/card.md)
- PageSummary (not in the Kit yet)
- [Badge](/design/components/badge.md)

# BarChart

> Single-series cobalt bars with a zero baseline, keyboard tooltips and an accessible data table.

- Status: **stable**
- Category: Data display
- Import: `import { BarChart } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/bar-chart

A single-series comparison with thin cobalt bars, a zero baseline, keyboard
tooltips and a screen-reader data table. Use for distributions or sequences;
use StatCard for headline totals and avoid repeating the same totals here.
For two+ series on the same categories, use `GroupedBarChart`.

## When to use

- Compare categories in workflow order or values over a short sequence.

## When not to use

- Repeating headline numbers already shown in StatCard.
- Multiple series on the same categories — use GroupedBarChart.
- Stacked values or negative values.

## Keyboard

- Tab — focus each bar and reveal its label and value
- Escape — dismiss the tooltip

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` (required) | `readonly { label: string; value: number; }[]` |  | One non-negative quantitative series, in the intended axis order. |
| `highlight` | `string` |  | Label of the one emphasized bar. Defaults to the first maximum. |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Horizontal for longer category labels; vertical for short sequences. |
| `valueFormat` | `((value: number) => string)` |  | Formats axis ticks, direct labels, tooltips and the accessible table. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Orientations

Shows orientations with BarChart. Use it to compare categories in workflow order or values over a short sequence.

Usage fragment · Supply the application values shown below.

```tsx
<BarChart data={[{ label: "Sprint 1", value: 28 }, { label: "Sprint 2", value: 36 }]} highlight="Sprint 2" title="Sprint velocity" />
```

### Projects by status

Shows projects by status with BarChart. Use it to compare categories in workflow order or values over a short sequence.

Usage fragment · Supply the application values shown below.

```tsx
<BarChart data={[{ label: "Planning", value: 3 }, { label: "In progress", value: 8 }, { label: "Complete", value: 2 }]} orientation="horizontal" highlight="In progress" title="Projects by status" />
```

### Zero values and formatting

Shows zero values and formatting with BarChart. Use it to compare categories in workflow order or values over a short sequence.

Usage fragment · Supply the application values shown below.

```tsx
<BarChart data={[{ label: "Sprint 1", value: 0 }, { label: "Sprint 2", value: 24 }]} valueFormat={(value) => `${value} SP`} title="Story points delivered" />
```

### No measurements

Shows no measurements with BarChart. Use it to compare categories in workflow order or values over a short sequence.

Usage fragment · Supply the application values shown below.

```tsx
<BarChart data={[]} title="Projects by status" />
```

### Open invoices by client

Pass label and value pairs to compare one number across a handful of clients.

Usage fragment · Supply the application values shown below.

```tsx
<BarChart
  aria-label="Open invoices by client"
  data={[
    { label: "Oakline", value: 7 },
    { label: "Brightside", value: 5 },
    { label: "Fernwood", value: 2 },
  ]}
/>
```

## Tokens

- `--chart-1` — Chart series 1 (sequential cobalt). (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--card` — Role: raised surface tier; alias of background-raised. shadcn alias of background-raised for Card. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))

## Related

- [GroupedBarChart](https://kit.revido.co/components/grouped-bar-chart.md)
- [StatCard](https://kit.revido.co/components/stat-card.md)
- [Tooltip](https://kit.revido.co/components/tooltip.md)
- [EmptyState](https://kit.revido.co/components/empty-state.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "data": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string"
          },
          "value": {
            "type": "number"
          }
        },
        "required": [
          "label",
          "value"
        ],
        "additionalProperties": false
      },
      "description": "One non-negative quantitative series, in the intended axis order."
    },
    "orientation": {
      "type": "string",
      "enum": [
        "vertical",
        "horizontal"
      ],
      "description": "Horizontal for longer category labels; vertical for short sequences.",
      "default": "vertical"
    },
    "valueFormat": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Formats axis ticks, direct labels, tooltips and the accessible table."
    },
    "highlight": {
      "type": "string",
      "description": "Label of the one emphasized bar. Defaults to the first maximum."
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "data"
  ]
}
```

## Candidates

- `bar-chart/open-invoices-by-client` — Pass label and value pairs to compare one number across a handful of clients.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `valueFormat` — Function/render prop requires application code; it is not a literal or binding.

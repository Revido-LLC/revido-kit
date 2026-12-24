# ComboChart

> Multi-series combination chart with positive/negative bars, overlaid lines, emphasized zero baseline, interactive legend, and shared category tooltips.

- Status: **beta**
- Category: Data display
- Import: `import { ComboChart } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/combo-chart

Multi-series combination chart supporting positive/negative bars and overlaid lines
on a shared Y-axis with an emphasized zero baseline, interactive legend, and shared
category tooltips.

## When to use

- Compare volume bars against a trend or target line on a shared scale.
- Visualize financial series that can cross below zero (such as net cash flow or profit/loss).

## When not to use

- A single non-negative bar series — use BarChart.
- Side-by-side non-negative bar comparisons without lines — use GroupedBarChart.
- Parts of one whole — use StackedBarChart.

## Keyboard

- Tab — focus legend toggles and each category column target
- Enter / Space — toggle a legend series or activate onCategoryPress
- Escape — dismiss the active category tooltip

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` (required) | `readonly ComboChartCategory[]` |  | Categories in axis order. Each holds one numeric value per series `id`. |
| `series` (required) | `readonly ComboChartSeries[]` |  | Series definitions rendered as bars, lines, or both on a shared Y-axis. |
| `deltaFormat` | `((current: number, previous: number, seriesId: string) => string)` |  | Optional delta formatter shown beside each series value in the category tooltip. |
| `highlight` | `string` |  | Category to emphasize with a quiet band and a stronger label. Bars keep their series colour. Defaults to none. |
| `interactiveLegend` | `boolean` | `true` | Allows clicking legend items to toggle series visibility (keeps at least one visible). |
| `onCategoryPress` | `((label: string) => void)` |  | Fired when a category column is activated. |
| `valueFormat` | `((value: number) => string)` |  | Formats axis ticks, tooltip values, and accessible table cells. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Positive and negative values

Draws positive bars upward and negative bars downward from an emphasized zero baseline, overlaid with a dashed target line.

Usage fragment · Supply the application values shown below.

```tsx
<ComboChart
  data={months}
  series={[
    { id: "revenue", label: "Revenue", mark: "bar", tone: 1 },
    { id: "net", label: "Net cash flow", mark: "both", tone: 2 },
    { id: "target", label: "Target", mark: "line", tone: 3, dashed: true },
  ]}
  valueFormat={money}
  highlight="Oct"
/>
```

### With period deltas

Formats month-over-month changes inside the shared category tooltip via deltaFormat.

Usage fragment · Supply the application values shown below.

```tsx
<ComboChart
  data={months}
  series={series}
  valueFormat={money}
  deltaFormat={(current, previous) =>
    previous ? `${Math.round(((current - previous) / Math.abs(previous)) * 100)}%` : null
  }
/>
```

### No measurements

Displays an empty state when all values are zero.

Usage fragment · Supply the application values shown below.

```tsx
<ComboChart data={[{ label: "Jul", values: { revenue: 0, net: 0 } }]} series={series} />
```

### Logged hours against plan

Draw what happened as bars and the plan as a dashed line on the same scale.

Usage fragment · Supply the application values shown below.

```tsx
<ComboChart
  aria-label="Logged and planned hours by week"
  data={[
    { label: "Week 1", values: { logged: 58, planned: 64 } },
    { label: "Week 2", values: { logged: 71, planned: 64 } },
    { label: "Week 3", values: { logged: 49, planned: 56 } },
  ]}
  series={[
    { id: "logged", label: "Logged", mark: "bar", tone: 1 },
    { id: "planned", label: "Planned", mark: "line", tone: 3, dashed: true },
  ]}
/>
```

## Tokens

- `--chart-1` — Chart series 1 (sequential cobalt). (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--chart-2` — Chart series 2 (sequential cobalt). (oklch(0.79 0.1055 269.41) / dark oklch(0.875 0.0607 269.41))
- `--chart-3` — Chart series 3 (sequential cobalt). (oklch(0.41 0.2006 269.41) / dark oklch(0.48 0.2065 269.41))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--border-strong` — Emphasised separators: hovered cards, split views. (oklch(0.13 0.0044 75 / 26%) / dark oklch(1 0 75 / 24%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [BarChart](https://kit.revido.co/components/bar-chart.md)
- [GroupedBarChart](https://kit.revido.co/components/grouped-bar-chart.md)
- [StackedBarChart](https://kit.revido.co/components/stacked-bar-chart.md)
- [Tooltip](https://kit.revido.co/components/tooltip.md)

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
          "values": {
            "type": "object",
            "properties": {},
            "additionalProperties": {
              "type": "number"
            }
          }
        },
        "required": [
          "label",
          "values"
        ],
        "additionalProperties": false
      },
      "description": "Categories in axis order. Each holds one numeric value per series `id`."
    },
    "series": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Key into each category's `values` map. Named `id`, not `key`: the Kit\nmanifest blocks `key` (React's reserved prop) at every depth."
          },
          "label": {
            "type": "string",
            "description": "Legend, tooltip, and accessible table column label."
          },
          "mark": {
            "type": "string",
            "enum": [
              "bar",
              "line",
              "both"
            ],
            "description": "Visual representation for this series."
          },
          "tone": {
            "type": "number",
            "enum": [
              1,
              2,
              3,
              4,
              5
            ],
            "description": "Maps to `chart-{n}` color tokens. Defaults by series order (1–5)."
          },
          "dashed": {
            "type": "boolean",
            "description": "Draws a dashed stroke for line marks to improve colorblind legibility."
          }
        },
        "required": [
          "id",
          "label"
        ],
        "additionalProperties": false
      },
      "description": "Series definitions rendered as bars, lines, or both on a shared Y-axis."
    },
    "valueFormat": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Formats axis ticks, tooltip values, and accessible table cells."
    },
    "deltaFormat": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Optional delta formatter shown beside each series value in the category tooltip."
    },
    "highlight": {
      "type": "string",
      "description": "Category to emphasize with a quiet band and a stronger label. Bars keep their series colour. Defaults to none."
    },
    "interactiveLegend": {
      "type": "boolean",
      "description": "Allows clicking legend items to toggle series visibility (keeps at least one visible).",
      "default": true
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
    "data",
    "series"
  ]
}
```

### Events

```json
[
  {
    "name": "onCategoryPress",
    "payload": {
      "type": "string"
    }
  }
]
```

## Candidates

- `combo-chart/logged-hours-against-plan` — Draw what happened as bars and the plan as a dashed line on the same scale.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `valueFormat` — Function/render prop requires application code; it is not a literal or binding.
- `deltaFormat` — Function/render prop requires application code; it is not a literal or binding.
- `onCategoryPress` — Event handlers are not settable props; use component events/actions with an app binding.

# GroupedBarChart

> Side-by-side bars for two or more series on a shared category axis (revenue vs profit by month).

- Status: **beta**
- Category: Data display
- Import: `import { GroupedBarChart } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/grouped-bar-chart

Side-by-side bars for two or more series sharing a category axis (e.g. revenue
and profit by month). Prefer `BarChart` for a single series. Bars draw
non-negative values only — a negative bar clamps to the baseline, while its
tooltip, accessible label and data table keep the real (negative) figure.

## When to use

- Compare two related measures across the same categories.
- Month or stage sequences where a single BarChart cannot show both series.

## When not to use

- A single series — use BarChart.
- Parts of one whole (revenue split into profit and expenses) — use StackedBarChart.
- Negative values — clamp to the baseline and show the real figure in a table.

## Keyboard

- Tab — focus each series bar and reveal its tooltip
- Enter / Space — activate onCategoryPress when provided
- Escape — dismiss the tooltip

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` (required) | `readonly GroupedBarChartCategory[]` |  | Categories in axis order. Each holds one value per series `id`. |
| `series` (required) | `readonly GroupedBarChartSeries[]` |  | Two or more series drawn side-by-side within each category. |
| `highlight` | `string` |  | Category to emphasize with a quiet band and a stronger label. Bars keep their series colour. Defaults to none. |
| `onCategoryPress` | `((label: string) => void)` |  | Fired when a category group is activated (bar or category label). |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Vertical for short sequences; horizontal when category labels are long. |
| `valueFormat` | `((value: number) => string)` |  | Formats axis ticks, direct labels, tooltips and the accessible table. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Orientations

Shows orientations with GroupedBarChart. Use it to compare two related measures across the same categories.

Usage fragment · Supply the application values shown below.

```tsx
<GroupedBarChart
  data={[{ label: "Oct", values: { revenue: 35000, profit: 11800 } }]}
  series={[
    { id: "revenue", label: "Revenue", tone: 1 },
    { id: "profit", label: "Profit", tone: 2 },
  ]}
  highlight="Oct"
/>
```

### Billing months

Shows billing months with GroupedBarChart. Use it to compare two related measures across the same categories.

Usage fragment · Supply the application values shown below.

```tsx
<GroupedBarChart
  data={months}
  series={[
    { id: "revenue", label: "Revenue", tone: 1 },
    { id: "profit", label: "Profit", tone: 2 },
  ]}
  valueFormat={money}
  highlight="Oct"
/>
```

### No measurements

Shows no measurements with GroupedBarChart. Use it to compare two related measures across the same categories.

Usage fragment · Supply the application values shown below.

```tsx
<GroupedBarChart data={[{ label: "Jul", values: { revenue: 0, profit: 0 } }]} series={series} />
```

### Tasks opened and closed

Put two counts side by side to see whether the team keeps up with new work.

Usage fragment · Supply the application values shown below.

```tsx
<GroupedBarChart
  aria-label="Tasks opened and closed by week"
  data={[
    { label: "Week 1", values: { opened: 18, closed: 12 } },
    { label: "Week 2", values: { opened: 14, closed: 17 } },
    { label: "Week 3", values: { opened: 9, closed: 15 } },
  ]}
  series={[
    { id: "opened", label: "Opened", tone: 1 },
    { id: "closed", label: "Closed", tone: 2 },
  ]}
/>
```

## Tokens

- `--chart-1` — Chart series 1 (sequential cobalt). (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--chart-2` — Chart series 2 (sequential cobalt). (oklch(0.79 0.1055 269.41) / dark oklch(0.875 0.0607 269.41))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [BarChart](https://kit.revido.co/components/bar-chart.md)
- [StackedBarChart](https://kit.revido.co/components/stacked-bar-chart.md)
- [StatCard](https://kit.revido.co/components/stat-card.md)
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
      "description": "Categories in axis order. Each holds one value per series `id`."
    },
    "series": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Key into each category's `values` map. Named `id`, not `key`: the Kit\nmanifest blocks `key` (React's reserved prop) at every depth, so a JSON\nspec could not set it."
          },
          "label": {
            "type": "string",
            "description": "Legend / tooltip / table column label."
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
            "description": "Maps to `bg-chart-{n}`. Defaults by series order (1, 2, …)."
          }
        },
        "required": [
          "id",
          "label"
        ],
        "additionalProperties": false
      },
      "description": "Two or more series drawn side-by-side within each category."
    },
    "orientation": {
      "type": "string",
      "enum": [
        "vertical",
        "horizontal"
      ],
      "description": "Vertical for short sequences; horizontal when category labels are long.",
      "default": "vertical"
    },
    "valueFormat": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Formats axis ticks, direct labels, tooltips and the accessible table."
    },
    "highlight": {
      "type": "string",
      "description": "Category to emphasize with a quiet band and a stronger label. Bars keep their series colour. Defaults to none."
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

- `grouped-bar-chart/orientations` — Shows orientations with GroupedBarChart. Use it to compare two related measures across the same categories.
- `grouped-bar-chart/tasks-opened-and-closed` — Put two counts side by side to see whether the team keeps up with new work.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `valueFormat` — Function/render prop requires application code; it is not a literal or binding.
- `onCategoryPress` — Event handlers are not settable props; use component events/actions with an app binding.

# StackedBarChart

> One bar per category, split into its parts, with the total at the bar's end (revenue split into profit and expenses by month).

- Status: **beta**
- Category: Data display
- Import: `import { StackedBarChart } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/stacked-bar-chart

One bar per category, split into its series (e.g. revenue split into profit
and expenses). The bar's length is the sum of its parts, and the total sits
at the bar's end. Use `GroupedBarChart` to compare series side by side and
`BarChart` for a single series. Parts draw non-negative values only: a
negative part draws as zero, so it has no segment or tooltip; the real figure
stays in the accessible summary and data table.

## When to use

- Show a whole and what it is made of: revenue = profit + expenses, budget = spent + remaining.
- Month or stage sequences where the total and its composition both matter.

## When not to use

- Compare two measures that are not parts of one whole — use GroupedBarChart.
- A single series — use BarChart.
- Negative parts — they draw as zero with no segment or tooltip, and the real figure stays in the accessible summary and table; pass parts that add up to the whole.

## Keyboard

- Tab — focus each segment and reveal its tooltip
- Enter / Space — activate onCategoryPress when provided
- Escape — dismiss the tooltip

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` (required) | `readonly StackedBarChartCategory[]` |  | Categories in axis order. Each holds one value per series `id`. |
| `series` (required) | `readonly StackedBarChartSeries[]` |  | Segments of each bar, in drawing order: from the baseline outward. |
| `highlight` | `string` |  | Category label to emphasize; the other bars dim. Defaults to none. |
| `onCategoryPress` | `((label: string) => void)` |  | Fired when a segment is activated. |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Vertical for short sequences; horizontal when category labels are long. |
| `valueFormat` | `((value: number) => string)` |  | Formats axis ticks, totals, tooltips and the accessible table. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Orientations

Shows orientations with StackedBarChart. Use it to show a whole and what it is made of: revenue = profit + expenses, budget = spent + remaining.

Usage fragment · Supply the application values shown below.

```tsx
<StackedBarChart
  data={[{ label: "Oct", values: { profit: 15661, expenses: 2400 } }]}
  series={[
    { id: "profit", label: "Profit", tone: 1 },
    { id: "expenses", label: "Expenses", tone: 4 },
  ]}
  highlight="Oct"
/>
```

### Revenue by month

Each bar is the month's revenue; its parts are the profit kept and the expenses it paid for.

Usage fragment · Supply the application values shown below.

```tsx
<StackedBarChart
  orientation="horizontal"
  data={months}
  series={[
    { id: "profit", label: "Profit", tone: 1 },
    { id: "expenses", label: "Expenses", tone: 4 },
  ]}
  valueFormat={money}
  highlight="Oct"
/>
```

### No measurements

Shows no measurements with StackedBarChart. Use it to show a whole and what it is made of: revenue = profit + expenses, budget = spent + remaining.

Usage fragment · Supply the application values shown below.

```tsx
<StackedBarChart data={[{ label: "Jul", values: { profit: 0, expenses: 0 } }]} series={series} />
```

### Billable and internal hours

Stack the parts when the weekly total matters as much as how it splits.

Usage fragment · Supply the application values shown below.

```tsx
<StackedBarChart
  aria-label="Billable and internal hours by week"
  data={[
    { label: "Week 1", values: { billable: 46, internal: 12 } },
    { label: "Week 2", values: { billable: 58, internal: 9 } },
    { label: "Week 3", values: { billable: 39, internal: 16 } },
  ]}
  series={[
    { id: "billable", label: "Billable", tone: 1 },
    { id: "internal", label: "Internal", tone: 4 },
  ]}
/>
```

## Tokens

- `--chart-1` — Chart series 1 (sequential cobalt). (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--chart-4` — Chart series 4 (sequential cobalt). (oklch(0.875 0.0607 269.41) / dark oklch(0.79 0.1055 269.41))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [GroupedBarChart](https://kit.revido.co/components/grouped-bar-chart.md)
- [BarChart](https://kit.revido.co/components/bar-chart.md)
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
      "description": "Segments of each bar, in drawing order: from the baseline outward."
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
      "description": "Formats axis ticks, totals, tooltips and the accessible table."
    },
    "highlight": {
      "type": "string",
      "description": "Category label to emphasize; the other bars dim. Defaults to none."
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

- `stacked-bar-chart/orientations` — Shows orientations with StackedBarChart. Use it to show a whole and what it is made of: revenue = profit + expenses, budget = spent + remaining.
- `stacked-bar-chart/billable-and-internal-hours` — Stack the parts when the weekly total matters as much as how it splits.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `valueFormat` — Function/render prop requires application code; it is not a literal or binding.
- `onCategoryPress` — Event handlers are not settable props; use component events/actions with an app binding.

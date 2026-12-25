# Meter

> Single or stacked progress with semantic segment fills and hover, keyboard and tap breakdowns.

- Status: **stable**
- Category: Data display
- Import: `import { Meter } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/meter

Thin single or stacked progress with named segment tooltips and an accessible
full breakdown. Hover a segment, Tab to the meter, or tap a segment for detail.
Use for a known scale, or for progress toward a goal that values may pass (set `target`,
optionally with `markers` and projected segments). Show unavailable text when scope is
unknown, and use Spinner for indeterminate work. Invalid or overflowing values throw RangeError.

## When to use

- Known progress against a positive maximum.
- Delivery states with fixed colors assigned by meaning.
- Progress toward a goal that can be exceeded, with reference ticks.

## When not to use

- Unknown scope — show No scope yet.
- Indeterminate loading — use Spinner.
- Compact record property — use ProgressPill.

## Keyboard

- Tab — reveal the full breakdown
- Escape — dismiss the tooltip
- Touch — tap a segment to toggle its breakdown

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` |  | Accessible name for the meter; provide it when the control needs a clear label. |
| `value` (required) | `number` |  | Controlled value displayed by the meter; provide it when the application owns the current value. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `details` | `ReactNode` |  | Secondary details displayed by meter; provide them when the main text needs more context. |
| `markers` | `readonly MeterMark[]` |  | Ticks on the scale, for example milestones beyond the target. Ids (or labels) must be unique. |
| `max` | `number` | `100` | Positive upper bound of the scale. When `target` is set and `max` is omitted, the scale extends to the largest of target, value, segment total and markers, so progress past the target never throws. An explicit max still throws on overflow. |
| `projectedLabel` | `string` | `"projected"` | Word after a projected segment's label, shown in parentheses. Pass a translation for non-English UIs. |
| `remainderLabel` | `string` | `"Not started"` | Name of the unfilled part; "Remaining" when `target` is set. |
| `segments` | `readonly MeterSegment[]` |  | Segments rendered by the meter; provide them when configuring its content. |
| `showHeader` | `boolean` | `true` | Show the label and summary above the track. |
| `showLegend` | `boolean` | `true` | Show a neutral-text legend with token swatches. |
| `showMarkLabels` | `boolean` | `false` | Print target and marker labels under the track (use at most 4 marks). Otherwise labels appear only in the tooltip and legend. A label that would overlap another at the current width is hidden (target first, then scale order); its tick stays, and every mark is still named in the tooltip, the legend (when shown) and accessible text. |
| `showScaleLabels` | `boolean` | `false` | Show the formatted zero and maximum under the scale. Useful for percentages and thresholds. |
| `size` | `"sm" \| "md"` | `"md"` | Fill thickness: sm = 4px, md = 8px. Hover targets remain 16px tall. |
| `target` | `MeterMark` |  | Goal line. Percentages in the summary, tooltip and breakdown are measured against it, so they can exceed 100%. |
| `tooltip` | `boolean` | `true` | Hover, keyboard and tap breakdown. |
| `trailing` | `ReactNode` |  | Content placed after the main label in meter; use it for metadata or a secondary control. |
| `valueFormat` | `((value: number) => string)` | `KitProvider locale number format, up to 6 fraction digits` | Formats every number in the tooltip, legend and accessible text. |
| `valueOfLabel` | `((value: string, total: string) => string)` | `` (value, total) => `${value} of ${total}` `` | Joins an amount and the total it is measured against, both already formatted. Pass a translation for non-English UIs. |
| `valueText` | `string` |  | Summary shared by the visible header and assistive technology. |

## Examples

### Threshold with a percentage scale

Shows threshold with a percentage scale with Meter. Use it for known progress against a positive maximum.

Usage fragment · Supply the application values shown below.

```tsx
<Meter label="Operating margin" value={30} max={100} target={{ value: 12, label: "Hurdle" }} showMarkLabels showScaleLabels />
```

### Single and stacked

Shows single and stacked with Meter. Use it for known progress against a positive maximum.

Usage fragment · Supply the application values shown below.

```tsx
<Meter label="Upload" value={65} valueText="13 of 20 files" />
<Meter label="Features" value={6} max={26} segments={[
  { id: "deployed", label: "Deployed", value: 4, tone: "success" },
  { id: "claimed", label: "Claimed", value: 2, tone: "warning" },
  { id: "in-progress", label: "In progress", value: 15, tone: "info" },
]} showLegend={false} />
```

### With legend

A legend with token swatches under the track. valueFormat (here euros) formats every number; build it from the Kit locale inside a component, e.g. `const euros = useAmountFormatter({ format: { style: "currency", currency: "EUR", maximumFractionDigits: 0 } })`.

Usage fragment · Supply the application values shown below.

```tsx
<Meter label="Delivery" value={4} max={10} segments={[{ id: "done", label: "Deployed", value: 4, tone: "success" }]} showLegend details="Verified delivery" />
// euros is a formatter in the Kit locale; create it inside your component:
// const euros = useAmountFormatter({ format: { style: "currency", currency: "EUR", maximumFractionDigits: 0 } });
<Meter label="Balance" value={1200} max={2000} valueFormat={euros} valueText={`${euros(1200)} of ${euros(2000)}`}
  segments={[{ id: "paid", label: "Paid", value: 1200, tone: "success" }, { id: "due", label: "Due", value: 450, tone: "warning" }]} />
```

### Target and markers

Progress toward a goal line with ticks beyond it. Without max, the scale extends to the furthest mark; percentages are measured against the target.

Usage fragment · Supply the application values shown below.

```tsx
<Meter label="Monthly goal" value={92} target={{ value: 110, label: "Target" }}
  markers={[{ value: 130, label: "Milestone 1" }, { value: 150, label: "Milestone 2" }]}
  segments={[{ id: "done", label: "Done", value: 92, tone: "primary" },
             { id: "planned", label: "Planned", value: 24, tone: "primary", variant: "projected" }]}
  valueText="92 of 110 · 18 to go" />
```

### Over target

Values may pass the target; the summary can exceed 100%. An explicit max still rejects overflow.

Usage fragment · Supply the application values shown below.

```tsx
<Meter label="Monthly goal" value={138} target={{ value: 110, label: "Target" }}
  markers={[{ value: 130, label: "Milestone 1" }, { value: 150, label: "Milestone 2" }]} showMarkLabels />
```

### Sizes

Shows sizes with Meter. Use it for known progress against a positive maximum.

Usage fragment · Supply the application values shown below.

```tsx
<Meter label="Small" value={40} size="sm" />
<Meter label="Medium" value={40} size="md" />
```

### Empty

Shows empty with Meter. Use it for known progress against a positive maximum.

Usage fragment · Supply the application values shown below.

```tsx
<Meter label="Upload" value={0} max={20} valueText="0 of 20 files" />
```

### Overflow guard

Values above max and overflowing segment totals are rejected with RangeError; validate data before rendering.

Usage fragment · Supply the application values shown below.

```tsx
<Meter label="Complete" value={100} max={100} />
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--success` — Role: success feedback tier. success text, icons and solid fills (AA on surfaces). (oklch(0.5 0.13 150) / dark oklch(0.79 0.13 150))
- `--warning` — Role: warning feedback tier. warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--info` — Role: informational feedback tier. info text, icons and solid fills (AA on surfaces). (oklch(0.52 0.1309 245) / dark oklch(0.79 0.1141 245))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--foreground-quaternary` — Disabled text and decorative icons only. Fails AA on purpose: never use it for text someone must read. (oklch(0.6 0.0077 75) / dark oklch(0.5 0.008 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)

## Related

- [ProgressPill](https://kit.revido.co/components/progress-pill.md)
- [Tooltip](https://kit.revido.co/components/tooltip.md)
- [StatCard](https://kit.revido.co/components/stat-card.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `details`, `trailing`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string",
      "description": "Accessible name for the meter; provide it when the control needs a clear label."
    },
    "value": {
      "type": "number",
      "description": "Controlled value displayed by the meter; provide it when the application owns the current value."
    },
    "max": {
      "type": "number",
      "description": "Positive upper bound of the scale. When `target` is set and `max` is omitted, the scale extends to\nthe largest of target, value, segment total and markers, so progress past the target never throws.\nAn explicit max still throws on overflow.",
      "default": 100
    },
    "target": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "Stable key; defaults to the label."
        },
        "value": {
          "type": "number",
          "description": "Finite, greater than 0 and at most the scale maximum."
        },
        "label": {
          "$ref": "#/definitions/shared1"
        }
      },
      "required": [
        "value",
        "label"
      ],
      "additionalProperties": false,
      "description": "Goal line. Percentages in the summary, tooltip and breakdown are measured against it, so they can exceed 100%."
    },
    "markers": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Stable key; defaults to the label."
          },
          "value": {
            "type": "number",
            "description": "Finite, greater than 0 and at most the scale maximum."
          },
          "label": {
            "$ref": "#/definitions/shared1"
          }
        },
        "required": [
          "value",
          "label"
        ],
        "additionalProperties": false
      },
      "description": "Ticks on the scale, for example milestones beyond the target. Ids (or labels) must be unique."
    },
    "showMarkLabels": {
      "type": "boolean",
      "description": "Print target and marker labels under the track (use at most 4 marks). Otherwise labels appear only in the tooltip and legend.\nA label that would overlap another at the current width is hidden (target first, then scale order); its tick stays,\nand every mark is still named in the tooltip, the legend (when shown) and accessible text.",
      "default": false
    },
    "showScaleLabels": {
      "type": "boolean",
      "description": "Show the formatted zero and maximum under the scale. Useful for percentages and thresholds.",
      "default": false
    },
    "valueFormat": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Formats every number in the tooltip, legend and accessible text."
    },
    "remainderLabel": {
      "type": "string",
      "description": "Name of the unfilled part; \"Remaining\" when `target` is set.",
      "default": "Not started"
    },
    "projectedLabel": {
      "type": "string",
      "description": "Word after a projected segment's label, shown in parentheses. Pass a translation for non-English UIs.",
      "default": "projected"
    },
    "valueOfLabel": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Joins an amount and the total it is measured against, both already formatted. Pass a translation for\nnon-English UIs."
    },
    "valueText": {
      "type": "string",
      "description": "Summary shared by the visible header and assistive technology."
    },
    "segments": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "label": {
            "type": "string"
          },
          "value": {
            "type": "number"
          },
          "tone": {
            "type": "string",
            "enum": [
              "neutral",
              "primary",
              "success",
              "warning",
              "danger",
              "info",
              "chart-1",
              "chart-2",
              "chart-3",
              "chart-4",
              "chart-5"
            ]
          },
          "variant": {
            "type": "string",
            "enum": [
              "solid",
              "projected"
            ],
            "description": "\"projected\" draws a lighter, outlined fill for planned or forecast amounts and is announced\nwith `projectedLabel` (\"(projected)\" by default). It never counts toward `value` or toward the amount remaining to `target`;\nwithout a target, the unfilled (\"Not started\") part is what is left after solid and projected segments."
          }
        },
        "required": [
          "id",
          "label",
          "value",
          "tone"
        ],
        "additionalProperties": false
      },
      "description": "Segments rendered by the meter; provide them when configuring its content."
    },
    "showLegend": {
      "type": "boolean",
      "description": "Show a neutral-text legend with token swatches.",
      "default": true
    },
    "details": {
      "x-kit": "node",
      "description": "Secondary details displayed by meter; provide them when the main text needs more context."
    },
    "trailing": {
      "x-kit": "node",
      "description": "Content placed after the main label in meter; use it for metadata or a secondary control."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md"
      ],
      "description": "Fill thickness: sm = 4px, md = 8px. Hover targets remain 16px tall.",
      "default": "md"
    },
    "showHeader": {
      "type": "boolean",
      "description": "Show the label and summary above the track.",
      "default": true
    },
    "tooltip": {
      "type": "boolean",
      "description": "Hover, keyboard and tap breakdown.",
      "default": true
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
    "label",
    "value"
  ],
  "definitions": {
    "shared1": {
      "type": "string",
      "description": "Name announced in the value text, for example \"Target\" or \"Milestone 1\"."
    }
  }
}
```

## Candidates

- `meter/threshold-with-a-percentage-scale` — Shows threshold with a percentage scale with Meter. Use it for known progress against a positive maximum.
- `meter/single-and-stacked#upload` — Shows single and stacked with Meter. Use it for known progress against a positive maximum.
- `meter/single-and-stacked#features` — Shows single and stacked with Meter. Use it for known progress against a positive maximum.
- `meter/with-legend#delivery` — A legend with token swatches under the track. valueFormat (here euros) formats every number; build it from the Kit locale inside a component, e.g. `const euros = useAmountFormatter({ format: { style: "currency", currency: "EUR", maximumFractionDigits: 0 } })`.
- `meter/target-and-markers` — Progress toward a goal line with ticks beyond it. Without max, the scale extends to the furthest mark; percentages are measured against the target.
- `meter/over-target` — Values may pass the target; the summary can exceed 100%. An explicit max still rejects overflow.
- `meter/sizes#sm` — Shows sizes with Meter. Use it for known progress against a positive maximum.
- `meter/sizes#md` — Shows sizes with Meter. Use it for known progress against a positive maximum.
- `meter/empty` — Shows empty with Meter. Use it for known progress against a positive maximum.
- `meter/overflow-guard` — Values above max and overflowing segment totals are rejected with RangeError; validate data before rendering.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `valueFormat` — Function/render prop requires application code; it is not a literal or binding.
- `valueOfLabel` — Function/render prop requires application code; it is not a literal or binding.

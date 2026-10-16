# Meter

> Single or stacked progress with semantic segment fills and hover, keyboard and tap breakdowns.

- Status: **stable**
- Category: Data display
- Import: `import { Meter } from "@revido-llc/kit";`
- Live docs: /design/components/meter

Thin single or stacked progress with named segment tooltips and an accessible
full breakdown. Hover a segment, Tab to the meter, or tap a segment for detail.
Use for a known scale; show unavailable text when scope is unknown, and use
Spinner for indeterminate work. Invalid or overflowing values throw RangeError.

## When to use

- Known progress against a positive maximum.
- Delivery states with fixed colors assigned by meaning.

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
| `label` (required) | `string` |  |  |
| `value` (required) | `number` |  |  |
| `className` | `string` |  |  |
| `details` | `ReactNode` |  |  |
| `max` | `number` | `100` | Positive upper bound. |
| `segments` | `readonly MeterSegment[]` |  |  |
| `showHeader` | `boolean` | `true` | Show the label and summary above the track. |
| `showLegend` | `boolean` | `true` | Show a neutral-text legend with token swatches. |
| `size` | `"sm" \| "md"` | `"md"` | Fill thickness: sm = 4px, md = 8px. Hover targets remain 16px tall. |
| `tooltip` | `boolean` | `true` | Hover, keyboard and tap breakdown. |
| `trailing` | `ReactNode` |  |  |
| `valueText` | `string` |  | Summary shared by the visible header and assistive technology. |

## Examples

### Single and stacked

```tsx
<Meter label="Upload" value={65} valueText="13 of 20 files" />
<Meter label="Features" value={6} max={26} segments={[
  { id: "deployed", label: "Deployed", value: 4, tone: "success" },
  { id: "claimed", label: "Claimed", value: 2, tone: "warning" },
  { id: "in-progress", label: "In progress", value: 15, tone: "info" },
]} showLegend={false} />
```

### With legend

```tsx
<Meter label="Delivery" value={4} max={10} segments={[{ id: "done", label: "Deployed", value: 4, tone: "success" }]} showLegend details="Verified delivery" />
```

### Sizes

```tsx
<Meter label="Small" value={40} size="sm" />
<Meter label="Medium" value={40} size="md" />
```

### Empty

```tsx
<Meter label="Upload" value={0} max={20} valueText="0 of 20 files" />
```

### Overflow guard

Values above max and overflowing segment totals are rejected with RangeError; validate data before rendering.

```tsx
<Meter label="Complete" value={100} max={100} />
```

## Tokens

- `--primary` — Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--success` — success text, icons and solid fills (AA on surfaces). (oklch(0.5 0.13 150) / dark oklch(0.79 0.13 150))
- `--warning` — warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--info` — info text, icons and solid fills (AA on surfaces). (oklch(0.52 0.1309 245) / dark oklch(0.79 0.1141 245))
- `--destructive` — destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.68 0.19 27))
- `--foreground-quaternary` — Disabled text, placeholders and decorative icons. Not for information that must be read. (oklch(0.6 0.0077 75) / dark oklch(0.5 0.008 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 8%) / dark oklch(1 0 75 / 10%))
- `--background` — Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)

## Related

- [ProgressPill](/design/components/progress-pill.md)
- [Tooltip](/design/components/tooltip.md)
- [StatCard](/design/components/stat-card.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `details`, `trailing`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string"
    },
    "value": {
      "type": "number"
    },
    "max": {
      "type": "number",
      "description": "Positive upper bound.",
      "default": 100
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
              "primary",
              "success",
              "warning",
              "danger",
              "neutral",
              "info",
              "chart-1",
              "chart-2",
              "chart-3",
              "chart-4",
              "chart-5"
            ]
          }
        },
        "required": [
          "id",
          "label",
          "value",
          "tone"
        ],
        "additionalProperties": false
      }
    },
    "showLegend": {
      "type": "boolean",
      "description": "Show a neutral-text legend with token swatches.",
      "default": true
    },
    "details": {
      "x-kit": "node"
    },
    "trailing": {
      "x-kit": "node"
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
      "type": "string"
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
  ]
}
```

## Candidates

- `meter/single-and-stacked#upload` — Single and stacked
- `meter/single-and-stacked#features` — Single and stacked
- `meter/with-legend` — With legend
- `meter/sizes#sm` — Sizes
- `meter/sizes#md` — Sizes
- `meter/empty` — Empty
- `meter/overflow-guard` — Values above max and overflowing segment totals are rejected with RangeError; validate data before rendering.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

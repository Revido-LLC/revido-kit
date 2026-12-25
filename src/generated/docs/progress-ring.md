# ProgressRing

> Circular or half-circle gauge for KPI ratios, quota usage, and goal completion.

- Status: **beta**
- Category: Feedback
- Import: `import { ProgressRing } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/progress-ring

Circular or half-circle gauge for KPI ratios, usage quotas, and goal completion.
Use Meter for multi-segment or target-tick scales, ProgressPill for table cells,
and Spinner when total completion is unknown.

## When to use

- Dashboard quota rings, seat utilization, or compact completion dials.
- Pair with `valueText` and `caption` for human- and agent-readable status labels.

## When not to use

- Multi-segment or target-tick scales — use Meter.
- Indeterminate pending actions — use Spinner.
- Compact inline table cells — use ProgressPill.

## Keyboard

- Non-interactive progressbar; exposes aria-valuenow, aria-valuemin, aria-valuemax, and aria-valuetext.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` (required) | `number` |  | Current value on `[min, max]`; non-finite or out-of-range values are clamped safely. |
| `caption` | `string` |  | Short secondary caption shown inside `lg` dials or beneath `md`/`arc` values. |
| `label` | `string` | `"Progress"` | Accessible name for the progressbar. |
| `max` | `number` | `100` | Upper bound of the scale; if `max <= min`, completion renders as `0%`. |
| `min` | `number` | `0` | Lower bound of the scale. |
| `shape` | `ProgressRingShape` | `"circle"` | Full 360° ring (`"circle"`) or 180° top gauge (`"arc"`). |
| `size` | `ProgressRingSize` | `"md"` | Dial scale: `sm` (24px inline ring + value beside), `md` (64px centered value), `lg` (96px centered value + caption). |
| `tone` | `ProgressRingTone` | `"primary"` | Semantic stroke colour; never convey status by colour alone—pair with `caption` or surrounding label. |
| `valueText` | `string` |  | Explicit visible and accessible value text (e.g. `"18 / 25 seats"`), replacing callback formatters for JSON composition. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Shapes and sizes

Full circle and half-circle arc dials across compact, medium, and large scales.

Usage fragment · Supply the application values shown below.

```tsx
<ProgressRing value={72} size="lg" caption="Storage" label="Storage quota" />
<ProgressRing value={64} shape="arc" size="lg" caption="Monthly limit" label="API quota" />
```

### Tones and quota labels

Semantic tones paired with explicit valueText and captions so state never relies on colour alone.

Usage fragment · Supply the application values shown below.

```tsx
<ProgressRing value={18} max={25} valueText="18 / 25" caption="Seats active" tone="success" size="lg" label="Seats active" />
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--success` — Role: success feedback tier. success text, icons and solid fills (AA on surfaces). (oklch(0.5 0.13 150) / dark oklch(0.79 0.13 150))
- `--warning` — Role: warning feedback tier. warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--info` — Role: informational feedback tier. info text, icons and solid fills (AA on surfaces). (oklch(0.52 0.1309 245) / dark oklch(0.79 0.1141 245))
- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))

## Related

- [Meter](https://kit.revido.co/components/meter.md)
- [ProgressPill](https://kit.revido.co/components/progress-pill.md)
- [Spinner](https://kit.revido.co/components/spinner.md)
- [StatCard](https://kit.revido.co/components/stat-card.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "value": {
      "type": "number",
      "description": "Current value on `[min, max]`; non-finite or out-of-range values are clamped safely."
    },
    "min": {
      "type": "number",
      "description": "Lower bound of the scale.",
      "default": 0
    },
    "max": {
      "type": "number",
      "description": "Upper bound of the scale; if `max <= min`, completion renders as `0%`.",
      "default": 100
    },
    "label": {
      "type": "string",
      "description": "Accessible name for the progressbar.",
      "default": "Progress"
    },
    "shape": {
      "type": "string",
      "enum": [
        "circle",
        "arc"
      ],
      "description": "Full 360° ring (`\"circle\"`) or 180° top gauge (`\"arc\"`).",
      "default": "circle"
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg"
      ],
      "description": "Dial scale: `sm` (24px inline ring + value beside), `md` (64px centered value), `lg` (96px centered value + caption).",
      "default": "md"
    },
    "tone": {
      "type": "string",
      "enum": [
        "primary",
        "success",
        "warning",
        "danger",
        "info"
      ],
      "description": "Semantic stroke colour; never convey status by colour alone—pair with `caption` or surrounding label.",
      "default": "primary"
    },
    "valueText": {
      "type": "string",
      "description": "Explicit visible and accessible value text (e.g. `\"18 / 25 seats\"`), replacing callback formatters for JSON composition."
    },
    "caption": {
      "type": "string",
      "description": "Short secondary caption shown inside `lg` dials or beneath `md`/`arc` values."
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
    "value"
  ]
}
```

## Candidates

- `progress-ring/shapes-and-sizes#lg` — Full circle and half-circle arc dials across compact, medium, and large scales.
- `progress-ring/shapes-and-sizes#lg-2` — Full circle and half-circle arc dials across compact, medium, and large scales.
- `progress-ring/tones-and-quota-labels` — Semantic tones paired with explicit valueText and captions so state never relies on colour alone.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

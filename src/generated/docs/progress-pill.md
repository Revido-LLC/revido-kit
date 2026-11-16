# ProgressPill

> Compact tabular percentage and progress track with detail available on hover or focus.

- Status: **stable**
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
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |
| `detail` | `ReactNode` |  |  |
| `label` | `string` | `"Progress"` | Accessible name. |
| `tone` | `"primary" \| "success" \| "warning"` | `"primary"` |  |
| `tooltip` | `boolean` |  | Reveal detail or descriptive valueText on hover/focus. Defaults on for detail or text longer than the percentage. |
| `valueText` | `string` |  | Visible and accessible completion text, e.g. "11% of items". |
| `variant` | `"outline" \| "ghost"` | `"outline"` | Bordered bar chip, or a chip-less ghost track inside a rail value. |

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

### Descriptive value tooltip

```tsx
<ProgressPill value={42} valueText="42% of planned SP" />
<ProgressPill value={42} valueText="42% of planned SP" tooltip={false} />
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

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `detail`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "value": {
      "type": "number",
      "description": "Progress from 0 to 100; out-of-range values are clamped."
    },
    "label": {
      "type": "string",
      "description": "Accessible name.",
      "default": "Progress"
    },
    "detail": {
      "x-kit": "node"
    },
    "valueText": {
      "type": "string",
      "description": "Visible and accessible completion text, e.g. \"11% of items\"."
    },
    "tooltip": {
      "type": "boolean",
      "description": "Reveal detail or descriptive valueText on hover/focus. Defaults on for detail or text longer than the percentage."
    },
    "tone": {
      "type": "string",
      "enum": [
        "primary",
        "success",
        "warning"
      ],
      "default": "primary"
    },
    "variant": {
      "type": "string",
      "enum": [
        "outline",
        "ghost"
      ],
      "description": "Bordered bar chip, or a chip-less ghost track inside a rail value.",
      "default": "outline"
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "value"
  ]
}
```

## Candidates

- `progress-pill/tones#progress-pill` — Tones
- `progress-pill/tones#success` — Tones
- `progress-pill/zero-and-complete#progress-pill` — Zero and complete
- `progress-pill/zero-and-complete#progress-pill-2` — Zero and complete
- `progress-pill/descriptive-value-tooltip#progress-pill` — Descriptive value tooltip
- `progress-pill/descriptive-value-tooltip#progress-pill-2` — Descriptive value tooltip

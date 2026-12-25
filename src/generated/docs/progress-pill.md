# ProgressPill

> Compact tabular percentage and progress track with detail available on hover or focus.

- Status: **stable**
- Category: Feedback
- Import: `import { ProgressPill } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/progress-pill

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
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `detail` | `ReactNode` |  | Supporting detail shown by progress pill; provide it when the main value needs clarification. |
| `label` | `string` | `"Progress"` | Accessible name. |
| `tone` | `"primary" \| "success" \| "warning"` | `"primary"` | Semantic colour treatment for the progress pill; choose it to convey status or action intent. |
| `tooltip` | `boolean` |  | Reveal detail or descriptive valueText on hover/focus. Defaults on for detail or text longer than the percentage. |
| `valueText` | `string` |  | Visible and accessible completion text, e.g. "11% of items". |
| `variant` | `"outline" \| "ghost"` | `"outline"` | Bordered bar chip, or a chip-less ghost track inside a rail value. |

## Examples

### Tones

Compares the semantic tones of ProgressPill. Use it for known completion at the end of a record's property bar.

Usage fragment · Supply the application values shown below.

```tsx
<ProgressPill value={42} detail="5 of 12 features done" />
<ProgressPill value={100} tone="success" detail="All 12 features done" />
```

### Zero and complete

Shows zero and complete with ProgressPill. Use it for known completion at the end of a record's property bar.

Usage fragment · Supply the application values shown below.

```tsx
<ProgressPill value={0} />
<ProgressPill value={100} />
```

### Descriptive value tooltip

Shows descriptive value tooltip with ProgressPill. Use it for known completion at the end of a record's property bar.

Usage fragment · Supply the application values shown below.

```tsx
<ProgressPill value={42} valueText="42% of planned SP" />
<ProgressPill value={42} valueText="42% of planned SP" tooltip={false} />
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--success` — Role: success feedback tier. success text, icons and solid fills (AA on surfaces). (oklch(0.5 0.13 150) / dark oklch(0.79 0.13 150))
- `--warning` — Role: warning feedback tier. warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [PropertySelect](https://kit.revido.co/components/property-select.md)
- [Tooltip](https://kit.revido.co/components/tooltip.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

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
      "x-kit": "node",
      "description": "Supporting detail shown by progress pill; provide it when the main value needs clarification."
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
      "description": "Semantic colour treatment for the progress pill; choose it to convey status or action intent.",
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
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "value"
  ]
}
```

## Candidates

- `progress-pill/tones#progress-pill` — Compares the semantic tones of ProgressPill. Use it for known completion at the end of a record's property bar.
- `progress-pill/tones#success` — Compares the semantic tones of ProgressPill. Use it for known completion at the end of a record's property bar.
- `progress-pill/zero-and-complete#progress-pill` — Shows zero and complete with ProgressPill. Use it for known completion at the end of a record's property bar.
- `progress-pill/zero-and-complete#progress-pill-2` — Shows zero and complete with ProgressPill. Use it for known completion at the end of a record's property bar.
- `progress-pill/descriptive-value-tooltip#progress-pill` — Shows descriptive value tooltip with ProgressPill. Use it for known completion at the end of a record's property bar.
- `progress-pill/descriptive-value-tooltip#progress-pill-2` — Shows descriptive value tooltip with ProgressPill. Use it for known completion at the end of a record's property bar.

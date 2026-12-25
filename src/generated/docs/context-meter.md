# ContextMeter

> A small, labelled gauge for conversation context usage with warning and danger thresholds.

- Status: **beta**
- Category: Data display
- Import: `import { ContextMeter } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/context-meter

Small context usage ring for a conversation toolbar. Use alongside the
model picker; larger progress summaries should use Meter.

## When to use

- Show remaining context beside a chat model choice.

## When not to use

- A full progress summary is needed; use Meter.

## Keyboard

- The meter adds no keyboard action; its labelled value is exposed to assistive technology.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `tooltipText` (required) | `string` |  | Text supplied by the application for the tooltip. |
| `value` (required) | `number \| null` |  | Percent of context used, from 0 to 100; null means unknown. |
| `accessibleLabel` | `string` | `"Context used"` | Screen reader name for the progressbar. Pass a translation for non-English UIs. |
| `estimatingLabel` | `string` | `"Estimating…"` | Unknown-value text. Pass a translation for non-English UIs. |
| `label` | `string` |  | Optional short text beside the ring, such as "21k left". |
| `loading` | `boolean` | `false` | Show a static track and estimating text while usage is being calculated. |
| `showLabel` | `"always" \| "from-warning"` | `"always"` | Show the compact text always, or only from the warning threshold (80%). |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Room to work

Primary arc with a visible track; P6 hides the text below the warning threshold.

Usage fragment · Supply the application values shown below.

```tsx
<ContextMeter value={12} label="21k left" showLabel="from-warning" accessibleLabel="Context used" tooltipText="3k used of 24k" />
```

### Approaching limit

Warning begins at 80 percent.

Usage fragment · Supply the application values shown below.

```tsx
<ContextMeter value={80} label="5k left" accessibleLabel="Context used" tooltipText="19.2k used of 24k" />
```

### Nearly full

Danger begins at 95 percent.

Usage fragment · Supply the application values shown below.

```tsx
<ContextMeter value={96} label="1k left" accessibleLabel="Context used" tooltipText="23k used of 24k" />
```

### Estimating

Unknown usage while the app calculates it.

Usage fragment · Supply the application values shown below.

```tsx
<ContextMeter value={null} loading tooltipText="" />
```

## Tokens

- `--border-strong` — Emphasised separators: hovered cards, split views. (oklch(0.13 0.0044 75 / 26%) / dark oklch(1 0 75 / 24%))
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--warning` — Role: warning feedback tier. warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))

## Related

- [Meter](https://kit.revido.co/components/meter.md)
- [Tooltip](https://kit.revido.co/components/tooltip.md)
- [ModelPicker](https://kit.revido.co/components/model-picker.md)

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
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ],
      "description": "Percent of context used, from 0 to 100; null means unknown."
    },
    "label": {
      "type": "string",
      "description": "Optional short text beside the ring, such as \"21k left\"."
    },
    "showLabel": {
      "type": "string",
      "enum": [
        "always",
        "from-warning"
      ],
      "description": "Show the compact text always, or only from the warning threshold (80%).",
      "default": "always"
    },
    "accessibleLabel": {
      "type": "string",
      "description": "Screen reader name for the progressbar. Pass a translation for non-English UIs.",
      "default": "Context used"
    },
    "tooltipText": {
      "type": "string",
      "description": "Text supplied by the application for the tooltip."
    },
    "loading": {
      "type": "boolean",
      "description": "Show a static track and estimating text while usage is being calculated.",
      "default": false
    },
    "estimatingLabel": {
      "type": "string",
      "description": "Unknown-value text. Pass a translation for non-English UIs.",
      "default": "Estimating…"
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
    "value",
    "tooltipText"
  ]
}
```

## Candidates

- `context-meter/room-to-work` — Primary arc with a visible track; P6 hides the text below the warning threshold.
- `context-meter/approaching-limit` — Warning begins at 80 percent.
- `context-meter/nearly-full` — Danger begins at 95 percent.
- `context-meter/estimating` — Unknown usage while the app calculates it.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

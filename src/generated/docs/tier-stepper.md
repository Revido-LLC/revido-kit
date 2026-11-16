# TierStepper

> A labelled spinbutton for an ordered set of named tiers, with visible reasons at its limits.

- Status: **beta**
- Category: Forms
- Import: `import { TierStepper } from "@revido-llc/kit";`
- Live docs: /design/components/tier-stepper

An ordered, labelled tier control with a single keyboard stop.

## When to use

- Size and complexity tiers in a decision estimate.

## When not to use

- Numeric quantities or currency — use NumberField.
- Unordered choices — use Select.

## Keyboard

- Arrow Up / Right — next tier
- Arrow Down / Left — previous tier
- Home / End — first / last tier

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `maxReason` (required) | `string` |  | Text shown when increment is unavailable. |
| `minReason` (required) | `string` |  | Text shown when decrement is unavailable. |
| `onChange` (required) | `(value: Value) => void` |  |  |
| `options` (required) | `readonly TierOption<Value>[]` |  |  |
| `value` (required) | `Value` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |
| `description` | `string` |  | Supporting text, such as `was Medium · Changed`, read with the spinbutton. |
| `isDisabled` | `boolean` | `false` |  |
| `size` | `"lg"` | `"lg"` | The decision-page control size. |

## Examples

### Estimate size

```tsx
<TierStepper label="Size" size="lg" options={sizeTiers} value={size} onChange={setSize}
  minReason="Tiny is the smallest size." maxReason="Huge is the largest size."
  description="was Medium · Changed" />
```

## Tokens

- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--foreground` — Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [NumberField](/design/components/number-field.md)
- [Switch](/design/components/switch.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string"
    },
    "options": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "value": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "number"
              }
            ]
          },
          "label": {
            "type": "string"
          }
        },
        "required": [
          "value",
          "label"
        ],
        "additionalProperties": false
      }
    },
    "value": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        }
      ]
    },
    "minReason": {
      "type": "string",
      "description": "Text shown when decrement is unavailable."
    },
    "maxReason": {
      "type": "string",
      "description": "Text shown when increment is unavailable."
    },
    "description": {
      "type": "string",
      "description": "Supporting text, such as `was Medium · Changed`, read with the spinbutton."
    },
    "size": {
      "type": "string",
      "const": "lg",
      "description": "The decision-page control size.",
      "default": "lg"
    },
    "isDisabled": {
      "type": "boolean",
      "default": false
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "label",
    "options",
    "value",
    "minReason",
    "maxReason"
  ]
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        }
      ]
    }
  }
]
```

## Candidates

- `tier-stepper/estimate-size` — Estimate size (documented: Prop options is not a literal or binding.)

## Unsupported props

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

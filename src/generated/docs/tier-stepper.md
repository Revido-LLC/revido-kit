# TierStepper

> A labelled spinbutton for an ordered set of named tiers, with visible reasons at its limits.

- Status: **beta**
- Category: Forms
- Import: `import { TierStepper } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/tier-stepper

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
| `label` (required) | `string` |  | Accessible name for the tier stepper; provide it when the control needs a clear label. |
| `maxReason` (required) | `string` |  | Text shown when increment is unavailable. |
| `minReason` (required) | `string` |  | Text shown when decrement is unavailable. |
| `onChange` (required) | `(value: Value) => void` |  | Receive changes from the tier stepper; use it to update controlled application state. |
| `options` (required) | `readonly TierOption<Value>[]` |  | Options rendered by the tier stepper; provide them when configuring its content. |
| `value` (required) | `Value` |  | Controlled value displayed by the tier stepper; provide it when the application owns the current value. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `description` | `string` |  | Supporting text, such as `was Medium · Changed`, read with the spinbutton. |
| `isDisabled` | `boolean` | `false` | Disable interaction with the tier stepper; use it when the action is unavailable. |
| `size` | `"lg"` | `"lg"` | The decision-page control size. |

## Examples

### Estimate size

Shows estimate size with TierStepper. Use it for size and complexity tiers in a decision estimate; the caption underneath reports the previous tier after a change.

Usage fragment · Supply the application values shown below.

```tsx
<TierStepper label="Size" size="lg" options={sizeTiers} value={size} onChange={setSize}
  minReason="Tiny is the smallest size." maxReason="Huge is the largest size."
  description="was Medium · Changed" />
```

### Limits

At a limit the matching reason joins the caption block underneath the control, so the smallest and largest tiers explain why a direction is unavailable.

Usage fragment · Supply the application values shown below.

```tsx
<TierStepper label="Size" size="lg" options={sizeTiers} value="huge" onChange={setSize}
  minReason="Tiny is the smallest size." maxReason="Huge is the largest size." />
```

## Tokens

- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [NumberField](https://kit.revido.co/components/number-field.md)
- [Switch](https://kit.revido.co/components/switch.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string",
      "description": "Accessible name for the tier stepper; provide it when the control needs a clear label."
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
      },
      "description": "Options rendered by the tier stepper; provide them when configuring its content."
    },
    "value": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        }
      ],
      "description": "Controlled value displayed by the tier stepper; provide it when the application owns the current value."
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
      "description": "Disable interaction with the tier stepper; use it when the action is unavailable.",
      "default": false
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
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

- `tier-stepper/estimate-size` — Shows estimate size with TierStepper. Use it for size and complexity tiers in a decision estimate; the caption underneath reports the previous tier after a change. (documented: Prop options is not a literal or binding.)

## Unsupported props

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

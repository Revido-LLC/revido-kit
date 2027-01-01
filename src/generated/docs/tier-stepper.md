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
| `label` (required) | `string` |  | Visible label and accessible name. |
| `maxReason` (required) | `string` |  | Text shown when increment is unavailable. |
| `minReason` (required) | `string` |  | Text shown when decrement is unavailable. |
| `onChange` (required) | `(value: Value) => void` |  | Called with the value of the new tier. |
| `options` (required) | `readonly TierOption<Value>[]` |  | The tiers, from low to high. |
| `value` (required) | `Value` |  | Value of the current tier. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `description` | `string` |  | Supporting text, such as `was Medium · Changed`, read with the spinbutton. |
| `isDisabled` | `boolean` | `false` | Turns the control off. |
| `size` | `"lg"` | `"lg"` | The decision-page control size. |

## Sample

Short and complete, with made-up data.

```tsx
"use client";

import { TierStepper } from "@revido/kit";
import { useState } from "react";

export function Example() {
  const [seats, setSeats] = useState(10);

  return (
    <TierStepper
      label="Seats"
      value={seats}
      onChange={setSeats}
      options={[{ value: 5, label: "5 seats" }, { value: 10, label: "10 seats" }, { value: 25, label: "25 seats" }]}
      minReason="5 seats is the smallest plan"
      maxReason="Contact us for more than 25 seats"
    />
  );
}
```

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

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string",
      "description": "Visible label and accessible name."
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
      "description": "The tiers, from low to high."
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
      "description": "Value of the current tier."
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
      "description": "Turns the control off.",
      "default": false
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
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

- `tier-stepper/sample` — A short, complete TierStepper.

## Unsupported props

- `onChange` — Event handler; use component events/actions with an app binding.

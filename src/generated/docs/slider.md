# Slider

> Drag along a 6px track with a cobalt fill; one thumb for a value, two for a range.

- Status: **stable**
- Category: Forms
- Import: `import { Slider } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/slider

Pick a number (or a range with two thumbs) by dragging along a track:
6px track, cobalt fill, 16px thumbs with the focus halo. Arrow keys step,
Page Up/Down jump, Home/End go to the ends.

Use for approximate values where the position matters more than the exact
number (zoom, thresholds, budgets in a filter). For exact amounts use
NumberField.

`formatOptions` writes the value as money, a percentage or a unit that `Intl.NumberFormat` knows; `valueFormat`
writes it in any other way.

Accepts the Radix props of the older wrapper (`value: number[]`, `defaultValue`,
`onValueChange`, `onValueCommit`, `min`, `max`, `step`, `disabled`) so
`components/ui/slider` can re-export it.

## When to use

- Approximate values where position matters more than the exact number (zoom, thresholds, filter ranges).

## When not to use

- Exact amounts, money or hours — use NumberField.

## Keyboard

- Arrow keys — step
- Page Up / Page Down — big step
- Home / End — min / max

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `defaultValue` | `SliderValue` |  | Starting value, when uncontrolled. |
| `disabled` | `boolean` |  | Radix compatibility: prefer `isDisabled`. |
| `label` | `ReactNode` |  | Visible label above the track. |
| `max` | `number` | `100` | Highest value. |
| `min` | `number` | `0` | Lowest value. |
| `onChange` | `((value: SliderValue) => void)` |  | Called continuously while dragging, with the same shape as `value`. |
| `onChangeEnd` | `((value: SliderValue) => void)` |  | Called when the user lets go. |
| `onValueChange` | `((value: number[]) => void)` |  | Radix compatibility: always receives an array. Prefer `onChange`. |
| `onValueCommit` | `((value: number[]) => void)` |  | Radix compatibility: always receives an array. Prefer `onChangeEnd`. |
| `showValue` | `boolean` | `false` | Show the formatted value next to the label. |
| `value` | `SliderValue` |  | A number for one thumb, an array for one thumb per entry (a range). |
| `valueFormat` | `((value: number) => string)` |  | Writes a value as text, next to the label and for screen readers, such as `(value) => value + " px"`. For what `formatOptions` cannot write: `Intl.NumberFormat` has no pixels, for example. It wins over `formatOptions`. |
| `formatOptions` | `NumberFormatOptions` |  | The display format of the value label. |
| `render` | `DOMRenderFunction<"div", SliderRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |

## Examples

### Single value

Shows single value with Slider. Use it for approximate values where position matters more than the exact number (zoom, thresholds, filter ranges).

Usage fragment · Supply the application values shown below.

```tsx
<Slider label="Confidence" showValue value={value} onChange={setValue} />
```

### Range

Pass an array for one thumb per entry.

Usage fragment · Supply the application values shown below.

```tsx
<Slider label="Budget" defaultValue={[2000, 8000]} max={10000} step={500}
  formatOptions={{ style: "currency", currency: "EUR" }} showValue />
```

### Pixels

Write the value yourself with valueFormat when Intl.NumberFormat has no such unit, such as pixels.

Usage fragment · Supply the application values shown below.

```tsx
<Slider label="Column width" showValue defaultValue={320} min={160} max={640} step={10}
  valueFormat={(value) => `${value} px`} />
```

### Disabled

Shows disabled with Slider. Use it for approximate values where position matters more than the exact number (zoom, thresholds, filter ranges).

Usage fragment · Supply the application values shown below.

```tsx
<Slider aria-label="Level" defaultValue={30} isDisabled />
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)

## Related

- [NumberField](https://kit.revido.co/components/number-field.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `label`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "label": {
      "x-kit": "node",
      "description": "Visible label above the track."
    },
    "showValue": {
      "type": "boolean",
      "description": "Show the formatted value next to the label.",
      "default": false
    },
    "valueFormat": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Writes a value as text, next to the label and for screen readers, such as `(value) => value + \" px\"`. For what\n`formatOptions` cannot write: `Intl.NumberFormat` has no pixels, for example. It wins over `formatOptions`."
    },
    "value": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "array",
          "items": {
            "type": "number"
          }
        }
      ],
      "description": "A number for one thumb, an array for one thumb per entry (a range)."
    },
    "defaultValue": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "array",
          "items": {
            "type": "number"
          }
        }
      ],
      "description": "Starting value, when uncontrolled."
    },
    "min": {
      "type": "number",
      "description": "Lowest value.",
      "default": 0
    },
    "max": {
      "type": "number",
      "description": "Highest value.",
      "default": 100
    },
    "disabled": {
      "type": "boolean",
      "description": "Radix compatibility: prefer `isDisabled`."
    },
    "id": {
      "type": "string"
    },
    "orientation": {
      "type": "string",
      "enum": [
        "horizontal",
        "vertical"
      ],
      "description": "The orientation of the Slider.",
      "default": "horizontal"
    },
    "isDisabled": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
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
          "type": "number"
        },
        {
          "type": "array",
          "items": {
            "type": "number"
          }
        }
      ]
    }
  },
  {
    "name": "onChangeEnd",
    "payload": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "array",
          "items": {
            "type": "number"
          }
        }
      ]
    }
  },
  {
    "name": "onValueChange",
    "payload": {
      "type": "array",
      "items": {
        "type": "number"
      }
    }
  },
  {
    "name": "onValueCommit",
    "payload": {
      "type": "array",
      "items": {
        "type": "number"
      }
    }
  }
]
```

## Candidates

- `slider/single-value` — Shows single value with Slider. Use it for approximate values where position matters more than the exact number (zoom, thresholds, filter ranges).
- `slider/disabled` — Shows disabled with Slider. Use it for approximate values where position matters more than the exact number (zoom, thresholds, filter ranges).

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `valueFormat` — Function or render prop; needs app code.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onChangeEnd` — Event handler; use component events/actions with an app binding.
- `onValueChange` — Event handler; use component events/actions with an app binding.
- `onValueCommit` — Event handler; use component events/actions with an app binding.

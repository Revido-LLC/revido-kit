# RadioCardGroup

> A RadioGroup whose options are cards (`RadioCard`), stacked or side by side
(`orientation="horizontal"`).

- Status: **beta**
- Category: Forms
- Import: `import { RadioCardGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/radio-card-group

A RadioGroup whose options are cards (`RadioCard`), stacked or side by side
(`orientation="horizontal"`). Same props as RadioGroup: `label`, `description`, `errorMessage`, `value`, `onChange`.
Arrow keys move and select, like any radio group.

Use when each option needs a logo, a description or a price (choose a
carrier, a plan). For short text-only options use RadioGroup.

## When to use

- Use RadioCardGroup in RadioCard.

## When not to use

- Use RadioCard for the full pattern.

## Keyboard

- Arrow keys — move and select
- Tab — enter and leave the group

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  | `Radio` elements (or `RadioGroupItem` + your own `<label htmlFor>`). |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `defaultValue` | `string` |  | The initially selected value (uncontrolled). |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `disabled` | `boolean` |  | Radix compatibility: prefer `isDisabled`. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for screen readers too. |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `onChange` | `((value: string) => void)` |  | Called with the newly selected value. |
| `onValueChange` | `((value: string) => void)` |  | Radix compatibility: prefer `onChange`. |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | `vertical` (default) stacks the cards. `horizontal` puts them side by side, all equally wide, with as many in a row as fit: on a phone or in a narrow panel they stack. Arrow keys work the same. |
| `required` | `boolean` |  | Radix compatibility: prefer `isRequired`. |
| `value` | `string` |  | The selected value (controlled). |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isInvalid` | `boolean` |  | Whether the input value is invalid. |
| `isReadOnly` | `boolean` |  | Whether the input can be selected but not changed by the user. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `name` | `string` |  | The name of the input element, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefname). |
| `render` | `DOMRenderFunction<"div", RadioGroupRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `validate` | `((value: string) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |

See [RadioCard](https://kit.revido.co/components/radio-card.md) for the complete composition.

## Examples

### Carrier choice

Shows RadioCardGroup in the RadioCard pattern. Use it when composing that part of RadioCard.

Usage fragment · Supply the application values shown below.

```tsx
<RadioCardGroup label="Carrier" value={value} onChange={setValue}>
  <RadioCard value="dpd" title="DPD Classic" description="1-2 days" leading={<Logo />} trailing="€6.20" />
</RadioCardGroup>
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--radius-card` — Cards and panels. (0.75rem)

## Related

- [RadioGroup](https://kit.revido.co/components/radio-group.md)
- [Select](https://kit.revido.co/components/select.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `label`, `description`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "x-kit": "node",
      "description": "Visible label. Omit only when an `aria-label` names the field."
    },
    "hideRequiredMark": {
      "type": "boolean",
      "description": "Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for\nscreen readers too.",
      "default": false
    },
    "description": {
      "x-kit": "node",
      "description": "One short sentence of help under the control."
    },
    "errorMessage": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "x-kit-unsupported": "Function or render prop; needs app code."
        }
      ],
      "description": "Error text shown while the field is invalid (or a function of the validation result)."
    },
    "orientation": {
      "type": "string",
      "enum": [
        "vertical",
        "horizontal"
      ],
      "description": "`vertical` (default) stacks the cards. `horizontal` puts them side by side, all equally wide, with as many in a row\nas fit: on a phone or in a narrow panel they stack. Arrow keys work the same.",
      "default": "vertical"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "children": {
      "x-kit": "node",
      "description": "`Radio` elements (or `RadioGroupItem` + your own `<label htmlFor>`)."
    },
    "value": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "The selected value (controlled)."
    },
    "defaultValue": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "The initially selected value (uncontrolled)."
    },
    "disabled": {
      "type": "boolean",
      "description": "Radix compatibility: prefer `isDisabled`."
    },
    "required": {
      "type": "boolean",
      "description": "Radix compatibility: prefer `isRequired`."
    },
    "id": {
      "type": "string"
    },
    "name": {
      "type": "string"
    },
    "form": {
      "type": "string"
    },
    "isRequired": {
      "type": "boolean"
    },
    "isDisabled": {
      "type": "boolean"
    },
    "isReadOnly": {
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
      "type": "string"
    }
  },
  {
    "name": "onValueChange",
    "payload": {
      "type": "string"
    }
  }
]
```

## Candidates

- `radio-card-group/side-by-side` — Short cards stand side by side, all equally wide, and stack where there is no room for two.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `errorMessage` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onValueChange` — Event handler; use component events/actions with an app binding.

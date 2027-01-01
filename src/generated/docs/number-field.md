# NumberField

> Localized number input for money and quantities: Intl formatting, locale parsing, clamping, optional − / + buttons.

- Status: **stable**
- Category: Forms
- Import: `import { NumberField } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/number-field

A localized number input for money, quantities, hours and percentages.
Formats with `Intl.NumberFormat` options (`formatOptions`), parses what the
user types in their locale (`1.234,50` in nl-NL), clamps to `minValue` /
`maxValue`, and steps with ↑/↓ and `step`, counted from `minValue`. Only the arrows
and buttons follow the step: a typed 15 stays 15. Tabular numerals.

`3,80` is read as 3.8 in every language, never as 380. Decimals a format does not
allow are rounded when the field loses focus.

Use for any numeric value a person types: `{ style: "currency", currency: "EUR" }`
for money, `{ style: "percent" }` for rates. Not for IDs, phone numbers or
codes (use a text input) and not for rough values (use Slider).

## When to use

- Money (`formatOptions={{ style: "currency", currency: "EUR" }}`), hours, quantities, percentages.
- Rates, capacity, estimates, billing and time entry.

## When not to use

- IDs, phone numbers, postcodes — use a text input.
- Rough values — use Slider.

## Keyboard

- ↑ / ↓ — step
- Page Up / Page Down — big step
- Home / End — min / max

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `align` | `"start" \| "end"` | `"start"` | Right-align the number (amount columns). |
| `className` | `string` |  | Classes for the root (label + control + help). Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `controlClassName` | `string` |  | Classes for the bordered control. |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `endAdornment` | `ReactNode` |  | Quiet unit inside the end edge of the field, such as `EUR`, `%` or `kg`. Sits before the stepper. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for screen readers too. |
| `inputMode` | `"none" \| "text" \| "tel" \| "url" \| "email" \| "numeric" \| "decimal" \| "search"` |  | Software keyboard on touch devices. Default: `decimal` when the format allows fractions, else `numeric` — chosen from the format, never the device, so the server and the browser render the same attribute (React Aria's device-based choice breaks hydration on phones and then sticks). |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `placeholder` | `string` |  | Placeholder shown while empty. |
| `separators` | `NumberSeparators` |  | The characters numbers are written with, such as `{ decimal: ",", group: "." }`. Default: the locale's. Set them for a language the browser has no number data for (Chromium then quietly uses English), such as Albanian. |
| `shape` | `ControlShape` | `"control"` | Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. |
| `showStepper` | `boolean` | `false` | Show − / + buttons. Off by default; arrow keys and the wheel still step. On touch screens they stand further apart where the field has room, so each has 44px to press. Their names follow React Aria's languages; translate `Decrease {label}` and `Increase {label}` in the Kit's messages for any other. |
| `size` | `ControlSize` | `"md"` | `md` 32px (default), `sm`/`compact` 28px for tables and toolbars, or `lg` 40px for touch, with 44px − / + buttons at the sides. |
| `startAdornment` | `ReactNode` |  | Quiet unit inside the start edge of the field, such as `€` or `EUR`. The number stays aligned by `align`. |
| `variant` | `ControlVariant` | `"default"` | Visual treatment for the number field; choose the variant that matches its context and emphasis. |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `decrementAriaLabel` | `string` |  | A custom aria-label for the decrement button. If not provided, the localized string "Decrement" is used. |
| `defaultValue` | `number` |  | The default value (uncontrolled). |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `incrementAriaLabel` | `string` |  | A custom aria-label for the increment button. If not provided, the localized string "Increment" is used. |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isInvalid` | `boolean` |  | Whether the input value is invalid. |
| `isReadOnly` | `boolean` |  | Whether the input can be selected but not changed by the user. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `isWheelDisabled` | `boolean` |  | Enables or disables changing the value with scroll. |
| `maxValue` | `number` |  | The largest value allowed for the input. |
| `minValue` | `number` |  | The smallest value allowed for the input. |
| `name` | `string` |  | The name of the input element, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefname). |
| `onChange` | `((value: number) => void)` |  | Handler that is called when the value changes. |
| `step` | `number` |  | The amount that the input value changes with each increment or decrement "tick". |
| `validate` | `((value: number) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |
| `value` | `number` |  | The current value (controlled). |

## Examples

### Currency (EUR, nl-NL)

Formats and parses in the user's locale; the value stays a plain number.

Usage fragment · Supply the application values shown below.

```tsx
<NumberField label="Amount" value={amount} onChange={setAmount}
  formatOptions={{ style: "currency", currency: "EUR" }} />
```

### Units inside the field

`startAdornment` / `endAdornment` show a symbol or code (`€`, `EUR`, `%`, `kg`) inside the field edge. The number keeps its `align`, so right-aligned amount columns stay aligned, and an end unit sits before the stepper.

Usage fragment · Supply the application values shown below.

```tsx
<NumberField label="Amount" align="end" startAdornment="€" endAdornment="EUR" value={amount} onChange={setAmount} />
```

### Quantity with stepper

− / + buttons for small quantities. `size="lg"` puts a 44px button on each side for touch. `separators` states how numbers are written for a language the browser has no data for, so `3,80` stays 3.8.

Usage fragment · Supply the application values shown below.

```tsx
<NumberField label="Seats" showStepper minValue={1} maxValue={50} />
<NumberField label="Weight" endAdornment="kg" size="lg" align="end" showStepper step={0.5}
  separators={{ decimal: ",", group: "." }} />
```

### Percentage and validation

Shows percentage and validation with NumberField. Use it for money (`formatOptions={{ style: "currency", currency: "EUR" }}`), hours, quantities, percentages.

Usage fragment · Supply the application values shown below.

```tsx
<NumberField label="Discount" formatOptions={{ style: "percent" }} />
```

### Compact

Shows compact with NumberField. Use it for money (`formatOptions={{ style: "currency", currency: "EUR" }}`), hours, quantities, percentages.

Usage fragment · Supply the application values shown below.

```tsx
<NumberField aria-label="Estimate" size="compact" />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--size-control` — Default control height. (2rem)

## Related

- [CurrencyField](https://kit.revido.co/components/currency-field.md)
- [Slider](https://kit.revido.co/components/slider.md)
- [Input](https://kit.revido.co/components/input.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `label`, `description`, `startAdornment`, `endAdornment`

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
    "separators": {
      "type": "object",
      "properties": {
        "decimal": {
          "type": "string",
          "description": "Between the whole part and the decimals, such as `,` in `3,80`."
        },
        "group": {
          "type": "string",
          "description": "Between groups of thousands, such as `.` in `12.500`. A space is written as a no-break space."
        }
      },
      "additionalProperties": false,
      "description": "The characters numbers are written with, such as `{ decimal: \",\", group: \".\" }`. Default: the locale's. Set them\nfor a language the browser has no number data for (Chromium then quietly uses English), such as Albanian."
    },
    "inputMode": {
      "type": "string",
      "enum": [
        "none",
        "text",
        "tel",
        "url",
        "email",
        "numeric",
        "decimal",
        "search"
      ],
      "description": "Software keyboard on touch devices. Default: `decimal` when the format allows\nfractions, else `numeric` — chosen from the format, never the device, so the\nserver and the browser render the same attribute (React Aria's device-based\nchoice breaks hydration on phones and then sticks)."
    },
    "className": {
      "type": "string",
      "description": "Classes for the root (label + control + help). Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "controlClassName": {
      "type": "string",
      "description": "Classes for the bordered control."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "`md` 32px (default), `sm`/`compact` 28px for tables and toolbars, or `lg` 40px for touch, with 44px − / + buttons at the sides.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the number field; choose the variant that matches its context and emphasis.",
      "default": "default"
    },
    "shape": {
      "type": "string",
      "enum": [
        "control",
        "button",
        "pill"
      ],
      "description": "Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round.",
      "default": "control"
    },
    "showStepper": {
      "type": "boolean",
      "description": "Show − / + buttons. Off by default; arrow keys and the wheel still step. On touch screens they stand further apart\nwhere the field has room, so each has 44px to press. Their names follow React Aria's\nlanguages; translate `Decrease {label}` and `Increase {label}` in the Kit's messages for any other.",
      "default": false
    },
    "placeholder": {
      "type": "string",
      "description": "Placeholder shown while empty."
    },
    "align": {
      "type": "string",
      "enum": [
        "start",
        "end"
      ],
      "description": "Right-align the number (amount columns).",
      "default": "start"
    },
    "startAdornment": {
      "x-kit": "node",
      "description": "Quiet unit inside the start edge of the field, such as `€` or `EUR`. The number stays aligned by `align`."
    },
    "endAdornment": {
      "x-kit": "node",
      "description": "Quiet unit inside the end edge of the field, such as `EUR`, `%` or `kg`. Sits before the stepper."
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
    },
    "value": {
      "type": "number"
    },
    "defaultValue": {
      "type": "number"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `number-field/compact` — Shows compact with NumberField. Use it for money (`formatOptions={{ style: "currency", currency: "EUR" }}`), hours, quantities, percentages.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `errorMessage` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.

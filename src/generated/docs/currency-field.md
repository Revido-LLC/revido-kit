# CurrencyField

> Amount field for a currency or a plain unit: groups digits while you type, reports a number on every edit, and never turns a text it refuses into another number.

- Status: **beta**
- Category: Forms
- Import: `import { CurrencyField } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/currency-field

An amount of money, or of any unit, as whole numbers or with decimals. Groups digits while someone types without
moving their caret, reports a `number | null` on every edit, and selects its content on focus so a new amount
replaces the old one. Pasted amounts (`12 500`, `12.500,00`) are read by the locale's rules.

It never guesses: a minus, too many decimals or a text it cannot read stays as typed, reports `null`, shows an
error and blocks its native form, instead of becoming another number. A form with `noValidate`, such as one of React
Hook Form, only sees the `null`: let it check `refusal`, the second argument of `onChange`.

Use for prices, totals, budgets and wages. For quantities with − / + buttons or percentages use NumberField; to
show an amount use Amount. Works in native forms (`name`) and with React Hook Form (`Controller`).

## When to use

- Prices, totals, budgets and wages a person types or pastes.
- Whole amounts with a plain unit (`endAdornment="Lekë"`), also in a language the browser has no number data for (`separators`).

## When not to use

- Quantities with − / + buttons, hours or percentages — use NumberField.
- Showing an amount — use Amount.

## Keyboard

- Tab — focus and select the amount, so typing replaces it
- Backspace / Delete — remove a digit; group separators are stepped over

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `align` | `"start" \| "end"` | `"start"` | Aligns the amount; `end` for columns of amounts. |
| `aria-label` | `string` |  | Accessible name of the input when there is no visible label. |
| `autoFocus` | `boolean` |  | Moves focus to the input on mount. |
| `className` | `string` |  | Classes for the root (label + control + help). Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `controlClassName` | `string` |  | Classes for the bordered control. |
| `currency` | `string` |  | ISO 4217 code such as `"EUR"`. Shows its symbol on the side the locale writes it and sets the number of decimals. |
| `decimals` | `number` |  | Digits after the decimal separator; `0` for whole amounts. Default: what the currency uses, else 0. |
| `defaultValue` | `number` |  | The initial amount (uncontrolled). |
| `description` | `ReactNode` |  | One short sentence of help under the field. |
| `endAdornment` | `ReactNode` |  | A unit after the amount, such as `Lekë`. Replaces the currency symbol. |
| `errorMessage` | `string \| ((validation: CurrencyFieldValidation) => ReactNode)` |  | Error text while invalid. A string replaces every message; a function receives the reason. Defaults come from the Kit's messages. |
| `form` | `string` |  | Id of the form the field belongs to when it is outside of it. |
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for screen readers too. |
| `id` | `string` |  | Id of the text input. |
| `inputMode` | `"numeric" \| "decimal" \| "text"` |  | Software keyboard on touch devices. Default: `numeric` for whole amounts, `decimal` with decimals, and `text` when a minus is allowed, because number keypads have no minus key. |
| `isDisabled` | `boolean` |  | Disables the input and leaves it out of its form. |
| `isInvalid` | `boolean` |  | Forces the invalid state (server errors). The field shows its own errors when it is left or its form is submitted, never mid-typing. |
| `isReadOnly` | `boolean` |  | Shows the amount without allowing edits. |
| `isRequired` | `boolean` |  | An empty field is an error once it is left or its form is submitted. |
| `label` | `ReactNode` |  | Visible label. Without one, pass `aria-label`. |
| `maxValue` | `number` |  | Highest amount; higher is an error, never corrected. |
| `minValue` | `number` | `0` | Lowest amount; lower is an error, never corrected. Below 0 allows a minus sign. |
| `name` | `string` |  | Form field name; the form receives the plain number (`12500.5`), or an empty string. |
| `onBlur` | `((event: FocusEvent<HTMLInputElement, Element>) => void)` |  | Called when the input loses the focus. |
| `onChange` | `((value: number, details: CurrencyFieldChangeDetails) => void)` |  | Called on every edit that changes the number, not only when the field is left. `null` when empty or refused. |
| `onFocus` | `((event: FocusEvent<HTMLInputElement, Element>) => void)` |  | Called when the input gets the focus; its content is selected. |
| `placeholder` | `string` |  | Hint shown while the field is empty, such as `"0"`. |
| `separators` | `NumberSeparators` |  | The characters amounts are written with, such as `{ decimal: ",", group: " " }`. Default: the locale's. Set them for a language the browser has no number data for. |
| `shape` | `ControlShape` | `"control"` | Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Control height on the shared scale: `sm` 28px, `md` 32px (default), `lg` 40px for touch. |
| `startAdornment` | `ReactNode` |  | A unit before the amount. Replaces the currency symbol. |
| `value` | `number` |  | The amount (controlled); `null` when empty. A refused text is `null` too and stays: to clear it, change the `key`. |
| `variant` | `ControlVariant` | `"default"` | Visual treatment; choose the variant that matches its context and emphasis. |

## Examples

### Reports while typing

`onChange` gets a `number | null` on every edit, so totals next to the field stay right. The symbol, its side and the decimals follow the currency and the locale.

Usage fragment · Supply the application values shown below.

```tsx
const [price, setPrice] = useState<number | null>(12500);
<CurrencyField label="Monthly price" currency="EUR" value={price} onChange={setPrice} />
```

### Plain unit and own separators

Whole amounts with a unit in words. `separators` states how numbers are written when the browser has no data for the language; pasting `12.500,00` or `12 500` gives 12500.

Usage fragment · Supply the application values shown below.

```tsx
<CurrencyField label="Price" endAdornment="Lekë" separators={{ decimal: ",", group: " " }}
  size="lg" value={price} onChange={setPrice} />
```

### In a form

With `name` a native form receives the plain number and waits while a text is refused. With React Hook Form spread `field` in a `Controller` and let its rule check `refusal`, because a refused text reports `null`. The field names the reason itself; an error moves the focus to the input.

Usage fragment · Supply the application values shown below.

```tsx
const refusal = useRef<CurrencyFieldRefusal | null>(null);

<Controller name="deposit" control={control}
  rules={{ validate: (value) => value !== null && refusal.current === null }}
  render={({ field, fieldState }) => (
    <CurrencyField {...field} label="Deposit" currency="EUR" isRequired isInvalid={fieldState.invalid}
      onChange={(value, details) => {
        refusal.current = details.refusal;
        field.onChange(value);
      }} />
  )} />
```

### Locales and states

The same amount in two locales, then invalid, disabled and read-only.

Usage fragment · Supply the application values shown below.

```tsx
<CurrencyField aria-label="Amount" currency="EUR" isInvalid errorMessage="Higher than the budget." />
```

## Tokens

- `--background-control` — Resting background of every input-like control (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--size-control` — Default control height. (2rem)

## Related

- [NumberField](https://kit.revido.co/components/number-field.md)
- [Amount](https://kit.revido.co/components/amount.md)
- [PhoneField](https://kit.revido.co/components/phone-field.md)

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
    "className": {
      "type": "string",
      "description": "Classes for the root (label + control + help). Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "controlClassName": {
      "type": "string",
      "description": "Classes for the bordered control."
    },
    "label": {
      "x-kit": "node",
      "description": "Visible label. Without one, pass `aria-label`."
    },
    "description": {
      "x-kit": "node",
      "description": "One short sentence of help under the field."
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
      "description": "Error text while invalid. A string replaces every message; a function receives the reason. Defaults come from the Kit's messages."
    },
    "value": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ],
      "description": "The amount (controlled); `null` when empty. A refused text is `null` too and stays: to clear it, change the `key`."
    },
    "defaultValue": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ],
      "description": "The initial amount (uncontrolled)."
    },
    "currency": {
      "type": "string",
      "description": "ISO 4217 code such as `\"EUR\"`. Shows its symbol on the side the locale writes it and sets the number of decimals."
    },
    "decimals": {
      "type": "number",
      "description": "Digits after the decimal separator; `0` for whole amounts. Default: what the currency uses, else 0."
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
      "description": "The characters amounts are written with, such as `{ decimal: \",\", group: \" \" }`. Default: the locale's. Set them for a language the browser has no number data for."
    },
    "startAdornment": {
      "x-kit": "node",
      "description": "A unit before the amount. Replaces the currency symbol."
    },
    "endAdornment": {
      "x-kit": "node",
      "description": "A unit after the amount, such as `Lekë`. Replaces the currency symbol."
    },
    "minValue": {
      "type": "number",
      "description": "Lowest amount; lower is an error, never corrected. Below 0 allows a minus sign.",
      "default": 0
    },
    "maxValue": {
      "type": "number",
      "description": "Highest amount; higher is an error, never corrected."
    },
    "isRequired": {
      "type": "boolean",
      "description": "An empty field is an error once it is left or its form is submitted."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disables the input and leaves it out of its form."
    },
    "isReadOnly": {
      "type": "boolean",
      "description": "Shows the amount without allowing edits."
    },
    "isInvalid": {
      "type": "boolean",
      "description": "Forces the invalid state (server errors). The field shows its own errors when it is left or its form is submitted, never mid-typing."
    },
    "name": {
      "type": "string",
      "description": "Form field name; the form receives the plain number (`12500.5`), or an empty string."
    },
    "form": {
      "type": "string",
      "description": "Id of the form the field belongs to when it is outside of it."
    },
    "id": {
      "type": "string",
      "description": "Id of the text input."
    },
    "placeholder": {
      "type": "string",
      "description": "Hint shown while the field is empty, such as `\"0\"`."
    },
    "inputMode": {
      "type": "string",
      "enum": [
        "numeric",
        "decimal",
        "text"
      ],
      "description": "Software keyboard on touch devices. Default: `numeric` for whole amounts, `decimal` with decimals, and `text` when a minus is allowed, because number keypads have no minus key."
    },
    "autoFocus": {
      "type": "boolean",
      "description": "Moves focus to the input on mount."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg"
      ],
      "description": "Control height on the shared scale: `sm` 28px, `md` 32px (default), `lg` 40px for touch.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment; choose the variant that matches its context and emphasis.",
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
    "align": {
      "type": "string",
      "enum": [
        "start",
        "end"
      ],
      "description": "Aligns the amount; `end` for columns of amounts.",
      "default": "start"
    },
    "hideRequiredMark": {
      "type": "boolean",
      "description": "Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for\nscreen readers too.",
      "default": false
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  }
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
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
          ]
        },
        "details": {
          "type": "object",
          "properties": {
            "refusal": {
              "anyOf": [
                {
                  "type": "string",
                  "enum": [
                    "minus",
                    "decimals",
                    "text"
                  ]
                },
                {
                  "type": "null"
                }
              ],
              "description": "Why the text is not a number the field accepts: it keeps what was typed and reports `null`."
            }
          },
          "required": [
            "refusal"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "value",
        "details"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onFocus",
    "payload": {
      "x-kit-unsupported": "FocusEvent<HTMLInputElement, Element> contains browser objects; bind the event in the app."
    }
  },
  {
    "name": "onBlur",
    "payload": {
      "x-kit-unsupported": "FocusEvent<HTMLInputElement, Element> contains browser objects; bind the event in the app."
    }
  }
]
```

## Candidates

- `currency-field/plain-unit-and-own-separators` — Whole amounts with a unit in words. `separators` states how numbers are written when the browser has no data for the language; pasting `12.500,00` or `12 500` gives 12500.
- `currency-field/locales-and-states` — The same amount in two locales, then invalid, disabled and read-only.

## Unsupported props

- `ref` — DOM escape hatch or mounted reference; not settable.
- `errorMessage` — Function or render prop; needs app code.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onFocus.payload` — FocusEvent<HTMLInputElement, Element> contains browser objects; bind the event in the app.
- `onFocus` — Event handler; use component events/actions with an app binding.
- `onBlur.payload` — FocusEvent<HTMLInputElement, Element> contains browser objects; bind the event in the app.
- `onBlur` — Event handler; use component events/actions with an app binding.

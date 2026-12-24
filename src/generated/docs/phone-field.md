# PhoneField

> Phone number field: searchable country code picker plus a national number input that formats as you type; the value is E.164.

- Status: **beta**
- Category: Forms
- Import: `import { PhoneField } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/phone-field

A phone number field: a searchable dialling code picker (`+31`; the list adds country names) then the
national number input, formatted as you type (`06 12345678` in NL). Pasting `+44 20 7946 0958` or
`0031 6 …` switches the country. The value is E.164 (`+31612345678`) or `""`, and the field shows
an error after it is left (or its form is submitted) when the number isn't a real number for the country (libphonenumber
full metadata). Validate on the server with `isValidPhoneNumber` from `@revido/kit/phone`.

Use for any phone number a person enters. Not for short codes, extensions or free-form contact
notes (TextField).

## When to use

- Any phone number a person enters: contact persons, sign-up, delivery and invoice addresses.
- Dutch apps that must also accept foreign numbers — paste `+44 20 7946 0958` or `0031 6 …` and the country follows.

## When not to use

- Short codes, extensions or free-form contact notes — use TextField.
- Displaying a stored number — format it with `parsePhoneNumber(value)?.international`.

## Keyboard

- Tab — country code picker, then the number input
- Type in the picker — filter by country name or dialling code (31, +31)
- ↓ / Alt+↓ — open the country list; Enter — pick; Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` |  | Accessible name of the number input when there is no visible label. |
| `autoFocus` | `boolean` |  | Moves focus to the number input on mount. |
| `className` | `string` |  | Classes for the root (label + controls + help). Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `countries` | `readonly PhoneFieldCountry[]` |  | Restrict the country list to these codes, in this order. Defaults to every country, by localized name. |
| `countryNames` | `CountryNames` |  | Country names for the list, its search and the picker's accessible name: a record by ISO code (`{ AL: "Shqipëri" }`) or a function. Needed for a language the browser has no names for; countries left out keep the browser's name. Keep the object or function stable between renders. |
| `defaultCountry` | `PhoneFieldCountry` | `"NL"` | Country selected while the value doesn't name one (ISO 3166-1 alpha-2). |
| `defaultValue` | `string` |  | The initial E.164 value (uncontrolled). |
| `description` | `ReactNode` |  | One short sentence of help under the field. |
| `errorMessage` | `string \| ((validation: PhoneFieldValidation) => ReactNode)` |  | Error text while invalid. A string replaces every message; a function receives why the field is invalid, so apps can translate `"required"` and `"invalid"` separately. Defaults come from the Kit catalog: `Enter a phone number.` and `Enter a valid phone number.` |
| `isDisabled` | `boolean` |  | Disables the country picker and the number input. |
| `isInvalid` | `boolean` |  | Forces the invalid state (server errors). Otherwise the field validates itself when it is left or its form is submitted, never mid-typing. |
| `isReadOnly` | `boolean` |  | Shows the value without allowing edits. |
| `isRequired` | `boolean` |  | Marks the field required; an empty field shows the required error after it is left or its form is submitted. |
| `label` | `ReactNode` |  | Visible label. Without one, pass `aria-label`. |
| `name` | `string` |  | Form field name; the form receives the E.164 value, not the formatted text. |
| `onBlur` | `(() => void)` |  | Called when the number input loses focus. |
| `onChange` | `((value: string, details: PhoneFieldChangeDetails) => void)` |  | Called with the E.164 value (`""` when empty) on every edit, plus the country and validity. |
| `onCountryChange` | `((country: PhoneFieldCountry) => void)` |  | Called when the country changes, by the picker or by a pasted international number. |
| `placeholder` | `string` |  | Hint shown in the number input while it is empty, e.g. `"06 12345678"`. |
| `preferredCountries` | `readonly PhoneFieldCountry[]` |  | Countries pinned above the rest of the list, in this order. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Control height on the shared scale: `sm` 28px, `md` 32px (default), `lg` 40px. On touch screens the text of `lg` is 16px, so iPhones do not zoom in. |
| `validate` | `((value: string, details: PhoneFieldChangeDetails) => string \| true)` |  | Extra rule on top of the built-in check, run on the E.164 value of a real number. Return an error message to fail, or `true`/`null`/`undefined` to pass. |
| `value` | `string` |  | The E.164 value (controlled), e.g. `"+31612345678"`; `""` when empty. |
| `variant` | `ControlVariant` | `"default"` | Visual treatment for both controls; choose the variant that matches its context and emphasis. |

## Examples

### Dutch default, foreign numbers welcome

NL is preselected and `06 12345678` formats as typed; pasting `+44 20 7946 0958` switches the picker to GB. Neighbours are pinned on top.

Usage fragment · Supply the application values shown below.

```tsx
<PhoneField label="Phone" defaultCountry="NL" preferredCountries={["NL", "BE", "DE"]}
  value={phone} onChange={(value, { isValid }) => setPhone(value)} />
```

### Controlled E.164 value

The form state holds E.164 (`+31612345678`); `onChange` also reports the country and whether the number is real.

Usage fragment · Supply the application values shown below.

```tsx
const [phone, setPhone] = useState("+31612345678");
<PhoneField label="Mobile" value={phone} onChange={(value) => setPhone(value)} />
```

### States

Invalid after leaving the field, required, disabled and read-only. Error texts come from the Kit catalog or `errorMessage`.

Usage fragment · Supply the application values shown below.

```tsx
<PhoneField label="Phone" isRequired
  errorMessage={({ reason }) => reason === "required" ? t("phone.required") : t("phone.invalid")} />
```

### Restricted countries and sizes

`countries` limits and orders the list (a pasted number from another country is invalid); sizes follow the shared control scale.

Usage fragment · Supply the application values shown below.

```tsx
<PhoneField aria-label="Phone" size="sm" countries={["NL", "BE", "LU"]} />
```

## Tokens

- `--background-control` — Resting background of every input-like control (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control` — Default control height. (2rem)

## Related

- [TextField](https://kit.revido.co/components/text-field.md)
- [ComboBox](https://kit.revido.co/components/combo-box.md)
- [NumberField](https://kit.revido.co/components/number-field.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `label`, `description`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "className": {
      "type": "string",
      "description": "Classes for the root (label + controls + help). Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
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
          "$ref": "#/definitions/shared1"
        }
      ],
      "description": "Error text while invalid. A string replaces every message; a function receives why the field is\ninvalid, so apps can translate `\"required\"` and `\"invalid\"` separately. Defaults come from the Kit\ncatalog: `Enter a phone number.` and `Enter a valid phone number.`"
    },
    "value": {
      "type": "string",
      "description": "The E.164 value (controlled), e.g. `\"+31612345678\"`; `\"\"` when empty."
    },
    "defaultValue": {
      "type": "string",
      "description": "The initial E.164 value (uncontrolled)."
    },
    "defaultCountry": {
      "type": "string",
      "description": "Country selected while the value doesn't name one (ISO 3166-1 alpha-2).",
      "default": "NL"
    },
    "countries": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Restrict the country list to these codes, in this order. Defaults to every country, by localized name."
    },
    "preferredCountries": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Countries pinned above the rest of the list, in this order."
    },
    "countryNames": {
      "anyOf": [
        {
          "type": "object",
          "properties": {},
          "additionalProperties": {
            "type": "string"
          }
        },
        {
          "$ref": "#/definitions/shared1"
        }
      ],
      "description": "Country names for the list, its search and the picker's accessible name: a record by ISO code (`{ AL: \"Shqipëri\" }`)\nor a function. Needed for a language the browser has no names for; countries left out keep the browser's name.\nKeep the object or function stable between renders."
    },
    "validate": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Extra rule on top of the built-in check, run on the E.164 value of a real number.\nReturn an error message to fail, or `true`/`null`/`undefined` to pass."
    },
    "isRequired": {
      "type": "boolean",
      "description": "Marks the field required; an empty field shows the required error after it is left or its form is submitted."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disables the country picker and the number input."
    },
    "isReadOnly": {
      "type": "boolean",
      "description": "Shows the value without allowing edits."
    },
    "isInvalid": {
      "type": "boolean",
      "description": "Forces the invalid state (server errors). Otherwise the field validates itself when it is left or its form is submitted, never mid-typing."
    },
    "name": {
      "type": "string",
      "description": "Form field name; the form receives the E.164 value, not the formatted text."
    },
    "placeholder": {
      "type": "string",
      "description": "Hint shown in the number input while it is empty, e.g. `\"06 12345678\"`."
    },
    "autoFocus": {
      "type": "boolean",
      "description": "Moves focus to the number input on mount."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg"
      ],
      "description": "Control height on the shared scale: `sm` 28px, `md` 32px (default), `lg` 40px. On touch screens the text of `lg` is 16px, so iPhones do not zoom in.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for both controls; choose the variant that matches its context and emphasis.",
      "default": "default"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "definitions": {
    "shared1": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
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
          "type": "string"
        },
        "details": {
          "type": "object",
          "properties": {
            "country": {
              "type": "string",
              "description": "The selected country after this edit (a pasted `+44 …` switches it)."
            },
            "isValid": {
              "type": "boolean",
              "description": "The number is a real number for its country. Always `false` when empty."
            }
          },
          "required": [
            "country",
            "isValid"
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
    "name": "onCountryChange",
    "payload": {
      "type": "string"
    }
  },
  {
    "name": "onBlur",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `phone-field/dutch-default-foreign-numbers-welcome` — NL is preselected and `06 12345678` formats as typed; pasting `+44 20 7946 0958` switches the picker to GB. Neighbours are pinned on top.
- `phone-field/restricted-countries-and-sizes` — `countries` limits and orders the list (a pasted number from another country is invalid); sizes follow the shared control scale.

## Unsupported props

- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `countryNames` — Function/render prop requires application code; it is not a literal or binding.
- `onCountryChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `validate` — Function/render prop requires application code; it is not a literal or binding.
- `onBlur` — Event handlers are not settable props; use component events/actions with an app binding.

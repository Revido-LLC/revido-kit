# CountrySelect

> Searchable country picker: the flag shows on every option and before the selected name; the value is an ISO 3166-1 alpha-2 code and names are localized.

- Status: **beta**
- Category: Forms
- Import: `import { CountrySelect } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/country-select

A searchable country picker: the flag shows on every option and before the selected name, the value
is the ISO alpha-2 code and names are localized with `Intl.DisplayNames` in the Kit locale. Type to
search by name or code. Use it for any "country" field outside a full address (customs country of
origin, shipping destinations, filters). In a postal address use AddressFields; for a dialling
code use PhoneField.

## When to use

- Any standalone country field: customs country of origin, shipping destinations, filters.
- Restrict the list with `countries` and pin the usual ones with `preferredCountries`.

## When not to use

- A postal address: AddressFields has its own country picker with the same flags and changes the form to the country.
- A dialling code: use PhoneField.

## Keyboard

- Type — search by country name or code
- ↓ / Alt+↓ — open the list; Enter — pick; Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  | Classes for the root (label + input + help). Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `controlClassName` | `string` |  | Classes for the bordered control. |
| `countries` | `readonly string[]` |  | Restrict the list to these codes, in this order. Defaults to the countries the Kit knows addresses for, by localized name. |
| `countryNames` | `CountryNames` |  | Country names by ISO code, as a record or a function, for a language the browser has no names for. Countries left out keep the browser's name. |
| `defaultValue` | `string` |  | The initially selected country code (uncontrolled). |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `emptyState` | `ReactNode` | `"No results"` | Shown in the popover when nothing matches. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `isLoading` | `boolean` |  | Shows a spinner in the input while async results load. |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `onChange` | `((country: string) => void)` |  | Called with the new ISO alpha-2 code (upper case), or `null` when cleared. |
| `placeholder` | `string` |  | Hint shown before a value is entered; use it to suggest the expected combo box input. |
| `preferredCountries` | `readonly string[]` |  | Codes pinned in a first group above the rest (e.g. the countries a shop ships to). Unknown codes are ignored. |
| `shape` | `ControlShape` |  | Corner radius of the frame, same names as Button `shape`. `control` (default, 6px) suits forms; `pill` matches SegmentedControl, FilterButton and Button in a toolbar. |
| `size` | `ControlSize` |  | `md` 32px (default) or `compact` 28px. |
| `value` | `string` |  | The selected country as an ISO 3166-1 alpha-2 code (`"NL"`), or `null` for none (controlled). |
| `variant` | `ControlVariant` |  | Visual treatment for the combo box; choose the variant that matches its context and emphasis. |
| `allowsEmptyCollection` | `boolean` |  | Whether the combo box allows the menu to be open when the collection is empty. |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `disabledKeys` | `Iterable<Key>` |  | The item keys that are disabled. These items cannot be selected, focused, or otherwise interacted with. |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isInvalid` | `boolean` |  | Whether the input value is invalid. |
| `isReadOnly` | `boolean` |  | Whether the input can be selected but not changed by the user. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `name` | `string` |  | The name of the input element, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefname). |
| `render` | `DOMRenderFunction<"div", ComboBoxRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `shouldFocusWrap` | `boolean` |  | Whether keyboard navigation is circular. |
| `validate` | `((value: ComboBoxValidationValue<"single">) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |

## Examples

### Controlled ISO code

The state holds the ISO alpha-2 code (`NL`); `onChange` reports `null` when the field is cleared.

Usage fragment · Supply the application values shown below.

```tsx
const [country, setCountry] = useState<string | null>("NL");
<CountrySelect label="Country of origin" value={country} onChange={setCountry} />
```

### Restricted list with preferred countries

Only the shipping countries are listed, in the given order; `preferredCountries` pins a group above the rest.

Usage fragment · Supply the application values shown below.

```tsx
<CountrySelect label="Ship to" countries={["NL", "BE", "DE", "FR", "GB", "CH", "NO", "US"]} preferredCountries={["NL", "BE"]} />
```

## Tokens

- `--background-control` — Resting background of every input-like control (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control` — Default control height. (2rem)

## Related

- [CountryFlag](https://kit.revido.co/components/country-flag.md)
- [ComboBox](https://kit.revido.co/components/combo-box.md)
- [AddressFields](https://kit.revido.co/components/address-fields.md)
- [PhoneField](https://kit.revido.co/components/phone-field.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `emptyState`, `label`, `description`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "className": {
      "type": "string",
      "description": "Classes for the root (label + input + help). Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "controlClassName": {
      "type": "string",
      "description": "Classes for the bordered control."
    },
    "isLoading": {
      "type": "boolean",
      "description": "Shows a spinner in the input while async results load."
    },
    "emptyState": {
      "x-kit": "node",
      "description": "Shown in the popover when nothing matches.",
      "default": "No results"
    },
    "placeholder": {
      "type": "string",
      "description": "Hint shown before a value is entered; use it to suggest the expected combo box input."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "`md` 32px (default) or `compact` 28px."
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the combo box; choose the variant that matches its context and emphasis."
    },
    "shape": {
      "type": "string",
      "enum": [
        "control",
        "pill"
      ],
      "description": "Corner radius of the frame, same names as Button `shape`. `control` (default, 6px) suits forms; `pill` matches SegmentedControl, FilterButton and Button in a toolbar."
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
      "description": "The selected country as an ISO 3166-1 alpha-2 code (`\"NL\"`), or `null` for none (controlled)."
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
      "description": "The initially selected country code (uncontrolled)."
    },
    "countries": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Restrict the list to these codes, in this order. Defaults to the countries the Kit knows addresses for, by localized name."
    },
    "preferredCountries": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Codes pinned in a first group above the rest (e.g. the countries a shop ships to). Unknown codes are ignored."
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
      "description": "Country names by ISO code, as a record or a function, for a language the browser has no names for. Countries left out keep the browser's name."
    },
    "label": {
      "x-kit": "node",
      "description": "Visible label. Omit only when an `aria-label` names the field."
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
          "$ref": "#/definitions/shared1"
        }
      ],
      "description": "Error text shown while the field is invalid (or a function of the validation result)."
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
  "x-kit-aria": true,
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
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ]
    }
  },
  {
    "name": "onOpenChange",
    "payload": {
      "type": "object",
      "properties": {
        "isOpen": {
          "type": "boolean"
        },
        "menuTrigger": {
          "type": "string",
          "enum": [
            "focus",
            "input",
            "manual"
          ]
        }
      },
      "required": [
        "isOpen",
        "menuTrigger"
      ],
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `country-select/restricted-list-with-preferred-countries` — Only the shipping countries are listed, in the given order; `preferredCountries` pins a group above the rest.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `countryNames` — Function/render prop requires application code; it is not a literal or binding.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

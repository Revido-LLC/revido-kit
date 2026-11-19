# AddressFields

> Postal address form that follows the selected country: fields, order, required parts, labels, postcode pattern, state list and house number split, from Google's address metadata.

- Status: **beta**
- Category: Forms
- Import: `import { AddressFields } from "@revido-llc/kit";`
- Live docs: /design/components/address-fields

A postal address form that follows the selected country: which fields show, their order and
rows, which are required, their labels (ZIP code, Eircode, State, Prefecture …), the postcode
pattern with a real example as placeholder, a state/province list where the country has one,
and a separate house number where that is the norm (NL, BE, DE …). Layout and rules come from
Google's address metadata (the data behind Chrome and Android address forms), bundled offline.
Validate on the server with `validateAddress` from `@revido-llc/kit/address`.

Use for any postal address a person enters: delivery, pickup, invoice. Not for a single free-text
location (TextField) or for showing a stored address (`formatAddressLines`).

## When to use

- Any postal address a person enters: delivery, pickup, invoice, warehouse.
- Apps that ship abroad: NL gets street + house number + addition, the US gets one street line, City, State and ZIP code.

## When not to use

- A single free-text location or a search query — use TextField or SearchField.
- Showing a stored address — print it with `formatAddressLines(value)`.
- Recipient name, company or phone — compose TextField and PhoneField beside it.

## Keyboard

- Tab — country, then each address field in the country's order
- Type in the country field — filter by country name or ISO code
- ↓ / Alt+↓ — open the country or state list; Enter — pick; Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` (required) | `AddressValue` |  | The address (controlled). `country` decides the layout. |
| `addressLine2` | `boolean` |  | Show the second address line. Defaults to on where the house number is part of the street line. |
| `aria-label` | `string` | `"Address" (Kit catalog)` | Accessible name of the group. |
| `autoCompleteSection` | `string` |  | Autofill section, e.g. `"shipping"` or `"billing"`, prefixed to each field's `autocomplete` token. |
| `className` | `string` |  | Classes for the root group. Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `countries` | `readonly string[]` |  | Restrict the country list to these codes, in this order. Defaults to every country, by localized name. |
| `errorMessage` | `((validation: AddressFieldsValidation) => string)` |  | Text for the built-in errors, which appear after a field is left or its form is submitted. Defaults come from the Kit catalog: `{label} is required.`, `Use a format like {example}.` and `Choose an option from the list.` |
| `errors` | `Partial<Record<AddressFieldsField, string>>` |  | Errors per field, e.g. from the server. Shown at once and in place of the built-in message. Keys are `AddressValue` field names (`postalCode`, `houseNumber` …) or `country`. |
| `houseNumber` | `"auto" \| "separate" \| "inline"` | `"auto"` | `auto` (default): a separate house number field in NL, BE, DE … (`HOUSE_NUMBER_COUNTRIES`); `separate` / `inline` force it. |
| `isDisabled` | `boolean` |  | Disables every control. |
| `isReadOnly` | `boolean` |  | Shows the address without allowing edits. |
| `name` | `string` |  | Form field name prefix: inputs are named `<name>.country`, `<name>.postalCode` …; the country submits its code. |
| `onChange` | `((value: AddressValue, details: AddressFieldsChangeDetails) => void)` |  | Called with the next address on every edit, plus whether it is valid for its country. |
| `preferredCountries` | `readonly string[]` |  | Countries pinned above the rest of the list, in this order. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Control height on the shared scale: `sm` 28px, `md` 32px (default), `lg` 40px. |
| `variant` | `ControlVariant` | `"default"` | Visual treatment for every control; choose the variant that matches its context and emphasis. |

## Examples

### Follows the country

The same component in four countries: NL splits house number and addition off the street, GB asks for a post town, the US adds a state list and ZIP code, JP a prefecture. Placeholders are real postcodes.

```tsx
<AddressFields value={{ country: "US" }} onChange={setAddress} />
```

### Controlled value

The form state holds plain fields (`street`, `houseNumber`, `postalCode` …); `onChange` also says whether the address is valid for its country. Switching country keeps what still applies.

```tsx
const [address, setAddress] = useState<AddressValue>({ country: "NL" });
<AddressFields value={address} preferredCountries={["NL", "BE", "DE"]}
  onChange={(value, { isValid }) => { setAddress(value); setValid(isValid); }} />
```

### Errors

Built-in errors appear after a field is left or the form is submitted; `errors` shows server messages at once.

```tsx
<AddressFields value={address} onChange={setAddress}
  errors={{ postalCode: serverErrors.postalCode }} />
```

### Dutch labels

Field labels and errors are Kit messages; `addressMessagesNl` is the Dutch catalog. Country names follow the locale.

```tsx
<KitProvider locale="nl-NL" messages={{ ...addressMessagesNl, ...appMessages }}>
  <AddressFields value={address} onChange={setAddress} />
</KitProvider>
```

## Tokens

- `--background-control` — Resting background of every input-like control (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 12%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.68 0.19 27))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control` — Default control height. (2rem)

## Related

- [TextField](/design/components/text-field.md)
- [ComboBox](/design/components/combo-box.md)
- [Select](/design/components/select.md)
- [PhoneField](/design/components/phone-field.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "className": {
      "type": "string",
      "description": "Classes for the root group. Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "value": {
      "type": "object",
      "properties": {
        "country": {
          "type": "string",
          "description": "ISO 3166-1 alpha-2 code."
        },
        "street": {
          "type": "string",
          "description": "The street name where the house number has its own field (NL, BE, DE …); the whole street line (`\"221B Baker Street\"`) elsewhere."
        },
        "houseNumber": {
          "type": "string",
          "description": "House number, only where it has its own field."
        },
        "houseNumberAddition": {
          "type": "string",
          "description": "House number addition (`\"A\"`, `\"bis\"`, `\"bus 3\"`), only in NL and BE."
        },
        "addressLine2": {
          "type": "string",
          "description": "Second address line: apartment, suite, building."
        },
        "dependentLocality": {
          "type": "string",
          "description": "District or neighbourhood below the city, where the country uses one (IE townland, KR district …)."
        },
        "city": {
          "type": "string",
          "description": "City, post town or suburb."
        },
        "state": {
          "type": "string",
          "description": "State, province, county … as its libaddressinput key (`\"CA\"`, `\"ON\"`, `\"Co. Dublin\"`)."
        },
        "postalCode": {
          "type": "string",
          "description": "Postal code, ZIP code, PIN code or Eircode."
        },
        "sortingCode": {
          "type": "string",
          "description": "Sorting code (e.g. a CEDEX code in FR)."
        }
      },
      "required": [
        "country"
      ],
      "additionalProperties": false,
      "description": "The address (controlled). `country` decides the layout."
    },
    "errors": {
      "type": "object",
      "properties": {
        "addressLine2": {
          "type": "string"
        },
        "city": {
          "type": "string"
        },
        "country": {
          "type": "string"
        },
        "dependentLocality": {
          "type": "string"
        },
        "houseNumber": {
          "type": "string"
        },
        "houseNumberAddition": {
          "type": "string"
        },
        "postalCode": {
          "type": "string"
        },
        "sortingCode": {
          "type": "string"
        },
        "state": {
          "type": "string"
        },
        "street": {
          "type": "string"
        }
      },
      "additionalProperties": false,
      "description": "Errors per field, e.g. from the server. Shown at once and in place of the built-in message.\nKeys are `AddressValue` field names (`postalCode`, `houseNumber` …) or `country`."
    },
    "errorMessage": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Text for the built-in errors, which appear after a field is left or its form is submitted.\nDefaults come from the Kit catalog: `{label} is required.`, `Use a format like {example}.` and\n`Choose an option from the list.`"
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
    "houseNumber": {
      "type": "string",
      "enum": [
        "auto",
        "separate",
        "inline"
      ],
      "description": "`auto` (default): a separate house number field in NL, BE, DE … (`HOUSE_NUMBER_COUNTRIES`); `separate` / `inline` force it.",
      "default": "auto"
    },
    "addressLine2": {
      "type": "boolean",
      "description": "Show the second address line. Defaults to on where the house number is part of the street line."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disables every control."
    },
    "isReadOnly": {
      "type": "boolean",
      "description": "Shows the address without allowing edits."
    },
    "name": {
      "type": "string",
      "description": "Form field name prefix: inputs are named `<name>.country`, `<name>.postalCode` …; the country submits its code."
    },
    "autoCompleteSection": {
      "type": "string",
      "description": "Autofill section, e.g. `\"shipping\"` or `\"billing\"`, prefixed to each field's `autocomplete` token."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg"
      ],
      "description": "Control height on the shared scale: `sm` 28px, `md` 32px (default), `lg` 40px.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for every control; choose the variant that matches its context and emphasis.",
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
  "required": [
    "value"
  ]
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
          "type": "object",
          "properties": {
            "country": {
              "type": "string",
              "description": "ISO 3166-1 alpha-2 code."
            },
            "street": {
              "type": "string",
              "description": "The street name where the house number has its own field (NL, BE, DE …); the whole street line (`\"221B Baker Street\"`) elsewhere."
            },
            "houseNumber": {
              "type": "string",
              "description": "House number, only where it has its own field."
            },
            "houseNumberAddition": {
              "type": "string",
              "description": "House number addition (`\"A\"`, `\"bis\"`, `\"bus 3\"`), only in NL and BE."
            },
            "addressLine2": {
              "type": "string",
              "description": "Second address line: apartment, suite, building."
            },
            "dependentLocality": {
              "type": "string",
              "description": "District or neighbourhood below the city, where the country uses one (IE townland, KR district …)."
            },
            "city": {
              "type": "string",
              "description": "City, post town or suburb."
            },
            "state": {
              "type": "string",
              "description": "State, province, county … as its libaddressinput key (`\"CA\"`, `\"ON\"`, `\"Co. Dublin\"`)."
            },
            "postalCode": {
              "type": "string",
              "description": "Postal code, ZIP code, PIN code or Eircode."
            },
            "sortingCode": {
              "type": "string",
              "description": "Sorting code (e.g. a CEDEX code in FR)."
            }
          },
          "required": [
            "country"
          ],
          "additionalProperties": false
        },
        "details": {
          "type": "object",
          "properties": {
            "isValid": {
              "type": "boolean",
              "description": "The address passes `validateAddress` for its country."
            },
            "issues": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "field": {
                    "type": "string",
                    "enum": [
                      "street",
                      "houseNumber",
                      "houseNumberAddition",
                      "addressLine2",
                      "dependentLocality",
                      "city",
                      "state",
                      "postalCode",
                      "sortingCode",
                      "country"
                    ]
                  },
                  "reason": {
                    "type": "string",
                    "enum": [
                      "required",
                      "invalid"
                    ],
                    "description": "`required`: empty but the country requires it; `invalid`: postcode pattern or unknown state."
                  }
                },
                "required": [
                  "field",
                  "reason"
                ],
                "additionalProperties": false
              },
              "description": "Every problem `validateAddress` finds, shown or not yet shown."
            },
            "format": {
              "type": "object",
              "properties": {
                "country": {
                  "type": "string"
                },
                "isKnownCountry": {
                  "type": "boolean",
                  "description": "Whether `country` has its own metadata (otherwise the generic layout applies)."
                },
                "rows": {
                  "type": "array",
                  "items": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "name": {
                          "type": "string",
                          "enum": [
                            "street",
                            "houseNumber",
                            "houseNumberAddition",
                            "addressLine2",
                            "dependentLocality",
                            "city",
                            "state",
                            "postalCode",
                            "sortingCode"
                          ]
                        },
                        "label": {
                          "type": "string",
                          "enum": [
                            "Street",
                            "Street address",
                            "House number",
                            "Addition",
                            "Apartment, suite, etc.",
                            "City",
                            "District",
                            "Post town",
                            "Suburb",
                            "Neighbourhood",
                            "Townland",
                            "Village / township",
                            "Area",
                            "County",
                            "Department",
                            "Do/Si",
                            "Emirate",
                            "Island",
                            "Oblast",
                            "Parish",
                            "Prefecture",
                            "Province",
                            "State",
                            "Postal code",
                            "ZIP code",
                            "PIN code",
                            "Eircode",
                            "Sorting code"
                          ]
                        },
                        "required": {
                          "type": "boolean"
                        },
                        "autoComplete": {
                          "type": "string",
                          "description": "HTML `autocomplete` token (without a section prefix), when one exists."
                        },
                        "example": {
                          "type": "string",
                          "description": "Example value for the placeholder (postcodes only, e.g. `\"1234 AB\"`)."
                        },
                        "span": {
                          "type": "number",
                          "enum": [
                            1,
                            2,
                            3
                          ],
                          "description": "Relative width when the field shares a row: 1 narrow, 2 medium, 3 wide."
                        }
                      },
                      "required": [
                        "name",
                        "label",
                        "required",
                        "span"
                      ],
                      "additionalProperties": false
                    }
                  },
                  "description": "Rows of fields in the country's order; fields in one row sit side by side on wide screens."
                },
                "fields": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "name": {
                        "type": "string",
                        "enum": [
                          "street",
                          "houseNumber",
                          "houseNumberAddition",
                          "addressLine2",
                          "dependentLocality",
                          "city",
                          "state",
                          "postalCode",
                          "sortingCode"
                        ]
                      },
                      "label": {
                        "type": "string",
                        "enum": [
                          "Street",
                          "Street address",
                          "House number",
                          "Addition",
                          "Apartment, suite, etc.",
                          "City",
                          "District",
                          "Post town",
                          "Suburb",
                          "Neighbourhood",
                          "Townland",
                          "Village / township",
                          "Area",
                          "County",
                          "Department",
                          "Do/Si",
                          "Emirate",
                          "Island",
                          "Oblast",
                          "Parish",
                          "Prefecture",
                          "Province",
                          "State",
                          "Postal code",
                          "ZIP code",
                          "PIN code",
                          "Eircode",
                          "Sorting code"
                        ]
                      },
                      "required": {
                        "type": "boolean"
                      },
                      "autoComplete": {
                        "type": "string",
                        "description": "HTML `autocomplete` token (without a section prefix), when one exists."
                      },
                      "example": {
                        "type": "string",
                        "description": "Example value for the placeholder (postcodes only, e.g. `\"1234 AB\"`)."
                      },
                      "span": {
                        "type": "number",
                        "enum": [
                          1,
                          2,
                          3
                        ],
                        "description": "Relative width when the field shares a row: 1 narrow, 2 medium, 3 wide."
                      }
                    },
                    "required": [
                      "name",
                      "label",
                      "required",
                      "span"
                    ],
                    "additionalProperties": false
                  },
                  "description": "`rows`, flattened."
                },
                "houseNumber": {
                  "type": "string",
                  "enum": [
                    "separate",
                    "inline"
                  ],
                  "description": "`separate`: house number (and in NL/BE the addition) get their own fields; `inline`: part of the street line."
                },
                "postalCodePattern": {
                  "x-kit-unsupported": "RegExp is a runtime object, not a JSON object.",
                  "description": "The postcode pattern (anchored, case-insensitive), when the country has one."
                },
                "postalCodeExample": {
                  "type": "string",
                  "description": "A real postcode of the country, e.g. `\"1234 AB\"`."
                },
                "subdivisions": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "name": {
                        "type": "string",
                        "description": "Display name, Latin script where Google provides one (`\"California\"`, `\"Tokyo\"`)."
                      },
                      "isoCode": {
                        "type": "string",
                        "description": "ISO 3166-2 subdivision code without the country prefix, when known."
                      }
                    },
                    "required": [
                      "name"
                    ],
                    "additionalProperties": false
                  },
                  "description": "Choices for `state`; empty when the country has no list (or no state field)."
                }
              },
              "required": [
                "country",
                "isKnownCountry",
                "rows",
                "fields",
                "houseNumber",
                "subdivisions"
              ],
              "additionalProperties": false,
              "description": "The layout of the address's country."
            }
          },
          "required": [
            "isValid",
            "issues",
            "format"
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
  }
]
```

## Candidates

- `address-fields/follows-the-country` — The same component in four countries: NL splits house number and addition off the street, GB asks for a post town, the US adds a state list and ZIP code, JP a prefecture. Placeholders are real postcodes. (documented: Prop onChange is not settable; use component events/actions.)

## Unsupported props

- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange.details.format.postalCodePattern` — RegExp is a runtime object, not a JSON object.
- `onChange.details.format.subdivisions[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.

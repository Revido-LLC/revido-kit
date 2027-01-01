# RecipientFields

> To, Cc and Bcc of a message: people as chips, with suggestions, pasted lists and addresses that can be corrected.

- Status: **beta**
- Category: Forms
- Import: `import { RecipientFields, RecipientField } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/recipient-fields

To, Cc and Bcc of a message. Cc and Bcc wait as quiet buttons at the end of the To line, open with the focus in them,
and fold away when they are still empty on leaving. A line with people in it always shows. One address can be in one
line only, and the menu of a chip (right-click, Space or a tap) moves it to another line.

With `isCollapsible` the lines fold to one while the focus is elsewhere. It always says how many people are in Bcc,
and it stays open while an address needs correcting. `maxRecipients` counts all lines together; in a form each line
is sent as `name.to`, `name.cc` and `name.bcc`.

Use `variant="plain"` in the header of a composer. For a single list use RecipientField.

## When to use

- The recipients of an e-mail or a shared document.
- RecipientField on its own for one list of addresses.

## When not to use

- Keywords — use TagField.
- People from a fixed list — use MultiComboBox.

## Keyboard

- Enter, Tab, comma or semicolon — turn the text into a chip, or take the suggestion
- Backspace in the empty input — select the last chip; again — remove it
- Arrow keys — move between the chips and the input
- Enter on a chip — edit it; Escape puts it back
- Space on a chip — edit, copy, move or remove it

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` | `"Recipients"` | Name of the group. |
| `className` | `string` |  | Placement classes. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `defaultValue` | `RecipientFieldsValue` | `EMPTY` | First people when uncontrolled. |
| `description` | `ReactNode` |  | Help under the field. |
| `errorMessage` | `string` |  | Error from the form. |
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for screen readers too. |
| `isCollapsible` | `boolean` |  | Folds to one line such as "Mark, Lisa and 3 more" while not in use. |
| `isDisabled` | `boolean` |  | Turns typing and changes off. |
| `isReadOnly` | `boolean` |  | Shows recipients without letting them change. |
| `isRequired` | `boolean` |  | At least one recipient. |
| `maxRecipients` | `number` |  | Most recipients allowed; more stay in the input as text. |
| `name` | `string` |  | Form name: one entry per address. |
| `onChange` | `((value: Required<RecipientFieldsValue>) => void)` |  | Called with all three lines. |
| `onSearch` | `((text: string, signal: AbortSignal) => Recipient[] \| Promise<Recipient[]>)` |  | Looks people up while typing. `signal` aborts an outdated search. |
| `placeholder` | `string` |  | Hint in the empty input. |
| `suggestions` | `Recipient[]` |  | People to suggest while typing. |
| `value` | `RecipientFieldsValue` |  | People per line. |
| `variant` | `"field" \| "plain"` | `"field"` | `field` has a frame; `plain` is a row without one, for the top of a composer. |

## Sample

Short and complete, with made-up data.

```tsx
import { RecipientFields } from "@revido/kit";

export function Example() {
  return (
    <RecipientFields defaultValue={{ to: [{ email: "alex@trailhead.example", name: "Alex" }] }} suggestions={[{ email: "sam@trailhead.example", name: "Sam" }]} />
  );
}
```

## Examples

### Composer rows

`variant="plain"` for the top of a composer. Outside the field all people fold to one line that still counts Bcc.

Usage fragment · Supply the application values shown below.

```tsx
const [people, setPeople] = useState<RecipientFieldsValue>({ to: [] });

<RecipientFields variant="plain" isCollapsible value={people} onChange={setPeople} suggestions={contacts} />
```

### Form fields

The same lines as labelled form fields. Cc and Bcc open from the end of the To line.

Usage fragment · Supply the application values shown below.

```tsx
<RecipientFields name="message" isRequired defaultValue={{ to: [] }} suggestions={contacts} />
```

### One list, with a search

RecipientField is one line. `onSearch` looks people up; a wrong address stays until it is corrected.

Usage fragment · Supply the application values shown below.

```tsx
<RecipientField
  label="Send the report to"
  value={people}
  onChange={setPeople}
  onSearch={(text) => findContacts(text)}
  maxRecipients={5}
/>
```

### Read only and disabled

Read-only recipients can be selected and copied; disabled ones cannot.

Usage fragment · Supply the application values shown below.

```tsx
<RecipientField label="Sent to" isReadOnly value={people} />
```

## Tokens

- `border-input`
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--badge-neutral` — Opaque neutral soft badge surface, including overlaid counts. (color-mix(in srgb, oklch(0.13 0.0044 75) 3.5%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(1 0 75) 9%, oklch(0.165 0.005 75)))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))

## Related

- [TagField](https://kit.revido.co/components/tag-field.md)
- [MultiComboBox](https://kit.revido.co/components/multi-combo-box.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `description`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "hideRequiredMark": {
      "type": "boolean",
      "description": "Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for\nscreen readers too.",
      "default": false
    },
    "suggestions": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "People to suggest while typing."
    },
    "variant": {
      "type": "string",
      "enum": [
        "field",
        "plain"
      ],
      "description": "`field` has a frame; `plain` is a row without one, for the top of a composer.",
      "default": "field"
    },
    "description": {
      "x-kit": "node",
      "description": "Help under the field."
    },
    "errorMessage": {
      "type": "string",
      "description": "Error from the form."
    },
    "placeholder": {
      "type": "string",
      "description": "Hint in the empty input."
    },
    "maxRecipients": {
      "type": "number",
      "description": "Most recipients allowed; more stay in the input as text."
    },
    "name": {
      "type": "string",
      "description": "Form name: one entry per address."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Turns typing and changes off."
    },
    "isReadOnly": {
      "type": "boolean",
      "description": "Shows recipients without letting them change."
    },
    "isRequired": {
      "type": "boolean",
      "description": "At least one recipient."
    },
    "className": {
      "type": "string",
      "description": "Placement classes. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "value": {
      "type": "object",
      "properties": {
        "to": {
          "$ref": "#/definitions/shared2"
        },
        "cc": {
          "$ref": "#/definitions/shared2"
        },
        "bcc": {
          "$ref": "#/definitions/shared2"
        }
      },
      "required": [
        "to"
      ],
      "additionalProperties": false,
      "description": "People per line."
    },
    "defaultValue": {
      "type": "object",
      "properties": {
        "to": {
          "$ref": "#/definitions/shared2"
        },
        "cc": {
          "$ref": "#/definitions/shared2"
        },
        "bcc": {
          "$ref": "#/definitions/shared2"
        }
      },
      "required": [
        "to"
      ],
      "additionalProperties": false,
      "description": "First people when uncontrolled."
    },
    "isCollapsible": {
      "type": "boolean",
      "description": "Folds to one line such as \"Mark, Lisa and 3 more\" while not in use."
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
      "type": "object",
      "properties": {
        "email": {
          "type": "string"
        },
        "name": {
          "type": "string"
        },
        "avatarSrc": {
          "type": "string"
        },
        "id": {
          "type": "string"
        }
      },
      "required": [
        "email"
      ],
      "additionalProperties": false
    },
    "shared2": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      }
    }
  }
}
```

### Events

```json
[
  {
    "name": "onSearch",
    "payload": {
      "type": "object",
      "properties": {
        "text": {
          "type": "string"
        },
        "signal": {
          "x-kit-unsupported": "AbortSignal is a runtime object, not a JSON object."
        }
      },
      "required": [
        "text",
        "signal"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onChange",
    "payload": {
      "type": "object",
      "properties": {
        "to": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "email": {
                "type": "string"
              },
              "name": {
                "type": "string"
              },
              "avatarSrc": {
                "type": "string"
              },
              "id": {
                "type": "string"
              }
            },
            "required": [
              "email"
            ],
            "additionalProperties": false
          }
        },
        "cc": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "email": {
                "type": "string"
              },
              "name": {
                "type": "string"
              },
              "avatarSrc": {
                "type": "string"
              },
              "id": {
                "type": "string"
              }
            },
            "required": [
              "email"
            ],
            "additionalProperties": false
          }
        },
        "bcc": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "email": {
                "type": "string"
              },
              "name": {
                "type": "string"
              },
              "avatarSrc": {
                "type": "string"
              },
              "id": {
                "type": "string"
              }
            },
            "required": [
              "email"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "to",
        "cc",
        "bcc"
      ],
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `recipient-fields/sample` — A short, complete RecipientFields.

## Unsupported props

- `onSearch.signal` — AbortSignal is a runtime object, not a JSON object.
- `onSearch` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.

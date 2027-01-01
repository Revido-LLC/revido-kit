# RecipientField

> One line of people with an e-mail address, as chips.

- Status: **beta**
- Category: Forms
- Import: `import { RecipientField } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/recipient-field

One line of people with an e-mail address, as chips. Typing filters the suggestions; any other address can be typed or
pasted too, also as `Name <a@b.c>` or a whole list. Enter, Tab, a comma, a semicolon and leaving the field make a chip.

Nothing is dropped in silence: a wrong address stays as an error chip that can be edited, an address that is already
there is named under the field, and what does not fit the maximum stays in the input.

Use it for one list of recipients. For To, Cc and Bcc use RecipientFields, for keywords TagField, and for people
from a fixed list MultiComboBox.

## When to use

- Use RecipientField in RecipientFields.

## When not to use

- Use RecipientFields for the full pattern.

## Keyboard

- Enter, Tab, comma or semicolon — turn the text into a chip, or take the suggestion
- Backspace in the empty input — select the last chip; again — remove it
- Arrow keys — move between the chips and the input
- Enter on a chip — edit it; Escape puts it back
- Space on a chip — edit, copy, move or remove it

## Before sending

The field never drops what someone typed. A wrong address stays in `value` as an error chip, so check before you send:

```ts
import { isEmailAddress } from "@revido/kit";

const wrong = [...value.to, ...value.cc, ...value.bcc].filter(({ email }) => !isEmailAddress(email));
if (wrong.length) return; // The field shows what is wrong; keep the message open.
```

`isEmailAddress` checks the form only, and also refuses invisible characters that come along with a copied address.

## Text and recipients

`parseRecipients` turns text into recipients the way the field reads a paste, and `formatRecipient` writes one back:

```ts
import { formatRecipient, parseRecipients } from "@revido/kit";

parseRecipients('Visser, Mark <mark@example.com>; "Bos, Lisa" <lisa@example.com>');
// [{ name: "Visser, Mark", email: "mark@example.com" }, { name: "Bos, Lisa", email: "lisa@example.com" }]

formatRecipient({ name: "Visser, Mark", email: "mark@example.com" });
// "Visser, Mark" <mark@example.com>
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` |  | Accessible name without a `label`. |
| `className` | `string` |  | Placement classes. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `defaultValue` | `Recipient[]` | `NONE` | First recipients when uncontrolled. |
| `description` | `ReactNode` |  | Help under the field. |
| `errorMessage` | `string` |  | Error from the form. |
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for screen readers too. |
| `isDisabled` | `boolean` |  | Turns typing and changes off. |
| `isReadOnly` | `boolean` |  | Shows recipients without letting them change. |
| `isRequired` | `boolean` |  | At least one recipient. |
| `label` | `ReactNode` |  | Visible label. Omit only with an `aria-label`. |
| `maxRecipients` | `number` |  | Most recipients allowed; more stay in the input as text. |
| `name` | `string` |  | Form name: one entry per address. |
| `onChange` | `((value: Recipient[]) => void)` |  | Called with the next list. |
| `onSearch` | `((text: string, signal: AbortSignal) => Recipient[] \| Promise<Recipient[]>)` |  | Looks people up while typing. `signal` aborts an outdated search. |
| `placeholder` | `string` |  | Hint in the empty input. |
| `suggestions` | `Recipient[]` |  | People to suggest while typing. |
| `value` | `Recipient[]` |  | The recipients. Wrong addresses stay in the list; check them with `isEmailAddress`. |
| `variant` | `"field" \| "plain"` |  | `field` has a frame; `plain` is a row without one, for the top of a composer. |

## Sample

Short and complete, with made-up data.

```tsx
import { RecipientField } from "@revido/kit";

export function Example() {
  return (
    <RecipientField label="To" defaultValue={[{ email: "alex@trailhead.example", name: "Alex" }]} suggestions={[{ email: "sam@trailhead.example", name: "Sam" }]} />
  );
}
```

See [RecipientFields](https://kit.revido.co/components/recipient-fields.md) for the complete composition.

## Examples

### One list, with a search

Shows RecipientField in the RecipientFields pattern. Use it when composing that part of RecipientFields.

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

- Slots: `description`, `label`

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
      "description": "`field` has a frame; `plain` is a row without one, for the top of a composer."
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
    "label": {
      "x-kit": "node",
      "description": "Visible label. Omit only with an `aria-label`."
    },
    "value": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "The recipients. Wrong addresses stay in the list; check them with `isEmailAddress`."
    },
    "defaultValue": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "First recipients when uncontrolled."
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
  }
]
```

## Candidates

- `recipient-field/sample` — A short, complete RecipientField.

## Unsupported props

- `onSearch.signal` — AbortSignal is a runtime object, not a JSON object.
- `onSearch` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.

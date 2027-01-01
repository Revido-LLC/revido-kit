# TagField

> Free-text list of short values: Enter, comma, Tab or paste turn text into removable tags.

- Status: **beta**
- Category: Forms
- Import: `import { TagField } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/tag-field

Free-text list of short values shown as removable chips. Type a value and
press Enter, comma or Tab (or leave the field) to turn it into a tag; paste
text with commas or new lines to add several at once; Backspace in the empty
input removes the last tag. Tags are trimmed, duplicates are ignored without
looking at case, `maxTags` caps the list and `validate` can refuse a tag with
a message. The value is a plain `string[]`.

Use for open-ended keywords or labels. For people with an e-mail address use
RecipientField, for choices from a fixed list MultiComboBox, for one value TextField.

## When to use

- Keywords or labels the person types freely.

## When not to use

- E-mail recipients — use RecipientField.
- Choosing from a fixed list — use MultiComboBox.
- One value — use TextField.

## Keyboard

- Enter, comma or Tab — turn the typed text into a tag
- Backspace in the empty input — remove the last tag
- Paste — commas and new lines split into several tags

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onChange` (required) | `(value: string[]) => void` |  | Called with the next list whenever a tag is added or removed. |
| `value` (required) | `string[]` |  | The tags, in order. |
| `aria-label` | `string` |  | Accessible name when there is no visible `label`. |
| `className` | `string` |  | Classes for the field root. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `description` | `ReactNode` |  | One short sentence of help under the field. |
| `errorMessage` | `string` |  | Error from the form. Shown instead of the description, and wins over a `validate` message. |
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for screen readers too. |
| `id` | `string` |  | Id of the text input; the label points at it. |
| `isDisabled` | `boolean` |  | Disables typing and hides the remove buttons. |
| `isRequired` | `boolean` |  | Marks the label as required with the Kit asterisk. |
| `label` | `ReactNode` |  | Visible label. Omit only with an `aria-label`. |
| `maxTags` | `number` |  | No more than this many tags; further ones are ignored. |
| `name` | `string` |  | Name of the text input, for forms that read it. |
| `placeholder` | `string` |  | Hint shown in the empty input while there are no tags. |
| `size` | `ControlSize` | `"md"` | Control size, like TextField. |
| `validate` | `((tag: string) => string)` |  | Checks one trimmed tag before it is added. Return the message to show under the field, or `null` when it is fine. |

## Sample

Short and complete, with made-up data.

```tsx
"use client";

import { TagField } from "@revido/kit";
import { useState } from "react";

export function Example() {
  const [tags, setTags] = useState(["Urgent", "Website"]);

  return (
    <TagField label="Tags" value={tags} onChange={setTags} />
  );
}
```

## Examples

### Keywords

Type a keyword and press Enter or a comma; paste a list to add several; Backspace removes the last one.

Usage fragment · Supply the application values shown below.

```tsx
<TagField label="Keywords" value={keywords} onChange={setKeywords} />
```

### Validation and a limit

`validate` refuses a tag with a message under the field; `maxTags` caps the list.

Usage fragment · Supply the application values shown below.

```tsx
<TagField label="Hashtags" value={value} onChange={setValue} maxTags={3} validate={(tag) => (/^#\w+$/.test(tag) ? null : "Start a hashtag with #, without spaces.")} />
```

## Tokens

- `border-input`
- `--background-control` — Resting background of every input-like control (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--badge-neutral` — Opaque neutral soft badge surface, including overlaid counts. (color-mix(in srgb, oklch(0.13 0.0044 75) 3.5%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(1 0 75) 9%, oklch(0.165 0.005 75)))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))

## Related

- [RecipientField](https://kit.revido.co/components/recipient-field.md)
- [MultiComboBox](https://kit.revido.co/components/multi-combo-box.md)
- [TextField](https://kit.revido.co/components/text-field.md)
- [Badge](https://kit.revido.co/components/badge.md)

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
    "hideRequiredMark": {
      "type": "boolean",
      "description": "Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for\nscreen readers too.",
      "default": false
    },
    "value": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "The tags, in order."
    },
    "label": {
      "x-kit": "node",
      "description": "Visible label. Omit only with an `aria-label`."
    },
    "description": {
      "x-kit": "node",
      "description": "One short sentence of help under the field."
    },
    "errorMessage": {
      "type": "string",
      "description": "Error from the form. Shown instead of the description, and wins over a `validate` message."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "Control size, like TextField.",
      "default": "md"
    },
    "maxTags": {
      "type": "number",
      "description": "No more than this many tags; further ones are ignored."
    },
    "validate": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Checks one trimmed tag before it is added. Return the message to show under the field, or `null` when it is fine."
    },
    "placeholder": {
      "type": "string",
      "description": "Hint shown in the empty input while there are no tags."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disables typing and hides the remove buttons."
    },
    "isRequired": {
      "type": "boolean",
      "description": "Marks the label as required with the Kit asterisk."
    },
    "name": {
      "type": "string",
      "description": "Name of the text input, for forms that read it."
    },
    "id": {
      "type": "string",
      "description": "Id of the text input; the label points at it."
    },
    "className": {
      "type": "string",
      "description": "Classes for the field root. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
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
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
]
```

## Candidates

- `tag-field/sample` — A short, complete TagField.

## Unsupported props

- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.
- `validate` — Function or render prop; needs app code.

# Chip

> A person, tag or picked value that can be pressed or removed.

- Status: **beta**
- Category: Data display
- Import: `import { Chip } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/chip

One thing in a list of things: a person, a tag, a picked value. It can be
pressed, removed or both; long text ends in an ellipsis. Corners follow the
theme's `radius.badge`.

For a read-only label use Badge, for a file AttachmentChip, for filters
FilterBar. To let people type or pick the values use TagField or MultiComboBox.

## When to use

- People or values in a list that can be removed.

## When not to use

- A read-only label: use Badge.
- A file: use AttachmentChip.

## Keyboard

- Enter or Space: press.
- Delete or Backspace: remove.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `isDisabled` | `boolean` |  | Dims the chip and stops its actions. |
| `isInvalid` | `boolean` |  | Danger ring and icon, e.g. for a wrong address. |
| `isSelected` | `boolean` |  | Brand fill. With `onPress` the chip is a toggle. |
| `leading` | `LeadingVisual` |  | Avatar, tiny picture or icon at the start, or a semantic visual such as `{ kind: "avatar", name }`, as in `ListRow`. Decorative: the text names the chip. |
| `onPress` | `(() => void)` |  | Makes the chip a button, e.g. to open the person. |
| `onRemove` | `(() => void)` |  | Shows a remove button. Delete and Backspace on the chip do the same. |
| `removeLabel` | `string` |  | Name of the remove button. Default "Remove" and the text. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
"use client";

import { Chip, Avatar, toast } from "@revido/kit";

export function Example() {
  return (
    <Chip leading={<Avatar name="Alex" size="xs" />} onRemove={() => toast("Alex removed")}>Alex</Chip>
  );
}
```

## Examples

### People

An avatar at the start, a remove button at the end. `leading` takes an element or a semantic visual such as `{ kind: "avatar", name }`, as in `ListRow`.

Usage fragment · Supply the application values shown below.

```tsx
<Chip leading={<Avatar name="Ada Lovelace" size="sm" />} onRemove={remove}>Ada Lovelace</Chip>
```

### States

With an icon, selected, invalid and disabled.

Usage fragment · Supply the application values shown below.

```tsx
<Chip isInvalid onRemove={remove}>ada@example</Chip>
<Chip isSelected={on} onPress={toggle}>Weekdays</Chip>
```

### All chips

Every label, thing and control in every state, side by side.

Usage fragment · Supply the application values shown below.

```tsx
<Badge tone="category-1">Design</Badge>
```

## Tokens

- `--radius-badge` — Badges, tags and chips. A full pill unless the theme sets radius.badge. (9999px)

## Related

- [Badge](https://kit.revido.co/components/badge.md)
- [TagField](https://kit.revido.co/components/tag-field.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `leading`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "leading": {
      "anyOf": [
        {
          "x-kit": "node"
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "icon"
            },
            "icon": {
              "type": "string",
              "enum": [
                "bell",
                "check",
                "chevron-down",
                "chevron-left",
                "chevron-right",
                "chevron-up",
                "circle-help",
                "clipboard",
                "file-text",
                "flag",
                "folder-kanban",
                "folder-open",
                "inbox",
                "info",
                "mail",
                "message-square",
                "minus",
                "octagon-alert",
                "pencil",
                "plus",
                "search",
                "settings",
                "sparkles",
                "trash-2",
                "user",
                "users",
                "x",
                "revido-assistant"
              ]
            },
            "tone": {
              "type": "string",
              "enum": [
                "danger",
                "default",
                "info",
                "primary",
                "secondary",
                "success",
                "tertiary",
                "warning"
              ]
            }
          },
          "required": [
            "kind",
            "icon"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "status"
            },
            "category": {
              "type": "string",
              "enum": [
                "backlog",
                "blocked",
                "cancelled",
                "done",
                "in-progress",
                "in-review",
                "todo"
              ]
            },
            "color": {
              "type": "string"
            },
            "progress": {
              "type": "number"
            }
          },
          "required": [
            "kind",
            "category"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "avatar"
            },
            "name": {
              "type": "string"
            },
            "src": {
              "type": "string"
            },
            "shape": {
              "type": "string",
              "enum": [
                "person",
                "company"
              ]
            }
          },
          "required": [
            "kind",
            "name"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "color"
            },
            "color": {
              "type": "string"
            }
          },
          "required": [
            "kind",
            "color"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "flag"
            },
            "country": {
              "type": "string"
            }
          },
          "required": [
            "kind",
            "country"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "priority"
            },
            "level": {
              "type": "string",
              "enum": [
                "none",
                "low",
                "medium",
                "high",
                "urgent"
              ]
            }
          },
          "required": [
            "kind",
            "level"
          ],
          "additionalProperties": false
        }
      ],
      "description": "Avatar, tiny picture or icon at the start, or a semantic visual such as `{ kind: \"avatar\", name }`, as in `ListRow`. Decorative: the text names the chip."
    },
    "removeLabel": {
      "type": "string",
      "description": "Name of the remove button. Default \"Remove\" and the text."
    },
    "isInvalid": {
      "type": "boolean",
      "description": "Danger ring and icon, e.g. for a wrong address."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Dims the chip and stops its actions."
    },
    "isSelected": {
      "type": "boolean",
      "description": "Brand fill. With `onPress` the chip is a toggle."
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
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
    "name": "onRemove",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onPress",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `chip/sample` — A short, complete Chip.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onRemove` — Event handler; use component events/actions with an app binding.
- `onPress` — Event handler; use component events/actions with an app binding.

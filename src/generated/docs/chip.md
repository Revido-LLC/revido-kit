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
| `leading` | `ReactNode` |  | Avatar, tiny picture or icon at the start. Decorative: the text names the chip. |
| `onPress` | `(() => void)` |  | Makes the chip a button, e.g. to open the person. |
| `onRemove` | `(() => void)` |  | Shows a remove button. Delete and Backspace on the chip do the same. |
| `removeLabel` | `string` |  | Name of the remove button. Default "Remove" and the text. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### People

An avatar at the start, a remove button at the end.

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

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `leading`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "leading": {
      "x-kit": "node",
      "description": "Avatar, tiny picture or icon at the start. Decorative: the text names the chip."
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

- `chip/people` — An avatar at the start, a remove button at the end. (documented: Prop leading is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onRemove` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.

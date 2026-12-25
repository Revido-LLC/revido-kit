# AvatarGroup

> Overlapping stack of Avatars with a `+N` overflow chip.

- Status: **stable**
- Category: Data display
- Import: `import { AvatarGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/avatar-group

Overlapping stack of Avatars with a `+N` overflow chip. Each avatar gets a
ring in the page background so the overlap reads; on a card, pass
`className="*:ring-card"`.

## When to use

- Use AvatarGroup in Avatar.

## When not to use

- Use Avatar for the full pattern.

## Keyboard

- The avatar has no focus stop or keyboard action; its accessible name is read in document order.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The `Avatar`s. |
| `max` | `number` |  | Show at most this many avatars, then a "+N" chip. |
| `shape` | `AvatarShape` |  | `person` for circles, `company` for rounded squares. |
| `size` | `AvatarSize` | `"md"` | Size for every Avatar in the group (an Avatar's own `size` wins). Default `md`. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

See [Avatar](https://kit.revido.co/components/avatar.md) for the complete composition.

## Examples

### Group

Shows AvatarGroup in the Avatar pattern. Use it when composing that part of Avatar.

Usage fragment · Supply the application values shown below.

```tsx
<AvatarGroup max={4} size="md">
  {assignees.map((a) => <Avatar key={a.id} name={a.name} src={a.avatarUrl} />)}
</AvatarGroup>
```

## Tokens

- `--secondary` — Role: neutral control fill tier, visible on popovers and dialogs. Secondary (neutral) control fill. Dark: one step above popovers, so it still shows in dialogs, sheets and menus. (oklch(0.95 0.0029 75) / dark oklch(0.31 0.007 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--avatar-tint` — Share of the color picked from the name in initials that follow the theme: 0% is neutral gray. Theme: avatar.color. (0%)
- `--avatar-blue` — Start (top left) of the blue gradient behind initials. (oklch(0.945 0.0273 250) / dark oklch(0.4 0.07 250))

## Related

- [Badge](https://kit.revido.co/components/badge.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "max": {
      "type": "number",
      "description": "Show at most this many avatars, then a \"+N\" chip."
    },
    "size": {
      "type": "string",
      "enum": [
        "xs",
        "sm",
        "md",
        "lg",
        "xl",
        "2xl"
      ],
      "description": "Size for every Avatar in the group (an Avatar's own `size` wins). Default `md`.",
      "default": "md"
    },
    "shape": {
      "type": "string",
      "enum": [
        "person",
        "company"
      ],
      "description": "`person` for circles, `company` for rounded squares."
    },
    "children": {
      "x-kit": "node",
      "description": "The `Avatar`s."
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
  "x-kit-aria": true,
  "required": [
    "children"
  ]
}
```

## Candidates

- `avatar-group/small-project-team` — List the avatars by hand when the team is small enough to show everyone.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

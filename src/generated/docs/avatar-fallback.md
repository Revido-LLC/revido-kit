# AvatarFallback

> Initials (or an icon) shown while the image loads, or when there is none.

- Status: **stable**
- Category: Data display
- Import: `import { AvatarFallback } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/avatar-fallback

Initials (or an icon) shown while the image loads, or when there is none.

## When to use

- Use AvatarFallback in Avatar.

## When not to use

- Use Avatar for the full pattern.

## Keyboard

- The avatar has no focus stop or keyboard action; its accessible name is read in document order.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `delayMs` | `number` |  | Wait this long before showing the fallback, to avoid a flash. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

See [Avatar](https://kit.revido.co/components/avatar.md) for the complete composition.

## Examples

### Image with fallback

Shows AvatarFallback in the Avatar pattern. Use it when composing that part of Avatar.

Usage fragment · Supply the application values shown below.

```tsx
<Avatar name={user.name} src={user.avatarUrl} />
// Beside the visible name, so a screen reader does not say it twice:
<Avatar name={user.name} src={user.avatarUrl} isDecorative />
// shadcn-compatible compound form:
<Avatar><AvatarImage src={url} alt={name} /><AvatarFallback>GH</AvatarFallback></Avatar>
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
    "delayMs": {
      "type": "number",
      "description": "Wait this long before showing the fallback, to avoid a flash."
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

## Candidates

- `avatar-fallback/initials-without-a-photo` — Compose the parts to choose the initials yourself.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

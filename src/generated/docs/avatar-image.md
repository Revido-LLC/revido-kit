# AvatarImage

> The Avatar's image.

- Status: **stable**
- Category: Data display
- Import: `import { AvatarImage } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/avatar-image

The Avatar's image. Only rendered once it has loaded; until then (or on error) the fallback shows.

## When to use

- Use AvatarImage in Avatar.

## When not to use

- Use Avatar for the full pattern.

## Keyboard

- The avatar has no focus stop or keyboard action; its accessible name is read in document order.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onLoadingStatusChange` | `((status: AvatarImageStatus) => void)` |  | Called as the image moves through loading → loaded/error (Radix-compatible). |
| `src` | `string` |  | Address of the picture. While it loads, or if it fails, the fallback shows. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Avatar](https://kit.revido.co/components/avatar.md) for the complete composition.

## Examples

### Image with fallback

Shows AvatarImage in the Avatar pattern. Use it when composing that part of Avatar.

Usage fragment · Supply the application values shown below.

```tsx
<Avatar name={user.name} src={user.avatarUrl} />
// shadcn-compatible compound form:
<Avatar><AvatarImage src={url} alt={name} /><AvatarFallback>GH</AvatarFallback></Avatar>
```

## Tokens

- `--secondary` — Role: neutral control fill tier, visible on popovers and dialogs. Secondary (neutral) control fill. Dark: one step above popovers, so it still shows in dialogs, sheets and menus. (oklch(0.95 0.0029 75) / dark oklch(0.31 0.007 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))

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
    "src": {
      "type": "string",
      "description": "Address of the picture. While it loads, or if it fails, the fallback shows."
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "alt": {
      "type": "string",
      "default": ""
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
    "name": "onLoadingStatusChange",
    "payload": {
      "type": "string",
      "enum": [
        "idle",
        "loading",
        "loaded",
        "error"
      ]
    }
  }
]
```

## Candidates

- `avatar-image/initials-without-a-photo` — Compose the image and fallback parts yourself when you need control over the initials.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onLoadingStatusChange` — Event handlers are not settable props; use component events/actions with an app binding.

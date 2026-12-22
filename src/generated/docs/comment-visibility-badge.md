# CommentVisibilityBadge

> One visibility treatment for comments and replies.

- Status: **stable**
- Category: Overlays
- Import: `import { CommentVisibilityBadge } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/comment-visibility-badge

One visibility treatment for comments and replies. Only authors receive the optional toggle; shared static comments need no badge.

## When to use

- Use CommentVisibilityBadge in RecordDrawer.

## When not to use

- Use RecordDrawer for the full pattern.

## Keyboard

- J / K or ↓ / ↑ — next / previous record, after saving edits.
- Enter or ⌘Enter — expand; Escape — collapse, then close.
- Tab — properties and actions; editing fields keep their own keys.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `isInternal` (required) | `boolean` |  | Controls whether the comment visibility badge internal is shown or enabled; set it when that state applies. |
| `inherited` | `boolean` | `false` | Replies inherit their internal parent's visibility and cannot change it. |
| `isDisabled` | `boolean` |  | Disable interaction with the comment visibility badge; use it when the action is unavailable. |
| `onPress` | `(() => void)` |  | Handle press from the comment visibility badge; provide it when the application needs to respond to that interaction. |

See [RecordDrawer](https://kit.revido.co/components/record-drawer.md) for the complete composition.

## Examples

### Comment visibility

Shows CommentVisibilityBadge in the RecordDrawer pattern. Use it when composing that part of RecordDrawer.

Usage fragment · Supply the application values shown below.

```tsx
<CommentVisibilityBadge isInternal />
<CommentVisibilityBadge isInternal inherited />
```

## Tokens

- `--record-drawer-width` — Record peek with a main column and property rail. (clamp(560px, 62vw, 880px))
- `--record-drawer-width-md` — Medium record peek with stacked properties. (clamp(420px, 48vw, 640px))
- `--record-drawer-width-sm` — Compact record peek; constrained to the viewport. (clamp(320px, 38vw, 480px))
- `--background-canvas` — App shell behind the inset panel: sidebar and outer frame. (oklch(0.964 0.0027 75) / dark oklch(0.145 0.0046 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- [Peek](https://kit.revido.co/components/peek.md)
- [EditableTitle](https://kit.revido.co/components/editable-title.md)
- [PropertySelect](https://kit.revido.co/components/property-select.md)
- [Disclosure](https://kit.revido.co/components/disclosure.md)
- [ProgressPill](https://kit.revido.co/components/progress-pill.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "isInternal": {
      "type": "boolean",
      "description": "Controls whether the comment visibility badge internal is shown or enabled; set it when that state applies."
    },
    "inherited": {
      "type": "boolean",
      "description": "Replies inherit their internal parent's visibility and cannot change it.",
      "default": false
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disable interaction with the comment visibility badge; use it when the action is unavailable."
    }
  },
  "additionalProperties": false,
  "required": [
    "isInternal"
  ]
}
```

### Events

```json
[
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

- `comment-visibility-badge/comment-visibility#comment-visibility-badge` — One warning-tinted lock badge. Authors pass onPress to toggle a root comment; inherited replies remain static with the same size and tone.
- `comment-visibility-badge/comment-visibility#comment-visibility-badge-2` — One warning-tinted lock badge. Authors pass onPress to toggle a root comment; inherited replies remain static with the same size and tone.

## Unsupported props

- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.

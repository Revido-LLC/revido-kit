# ChatComposerShell

> Sticky, safe-area-aware composer layout.

- Status: **beta**
- Category: Data display
- Import: `import { ChatComposerShell } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/chat-composer-shell

Sticky, safe-area-aware composer layout. Owns no draft/send behavior; supply accessible attach/editor/send controls.

## When to use

- Use ChatComposerShell in ChatThread.

## When not to use

- Use ChatThread for the full pattern.

## Keyboard

- Tab — enter the log, current message and message controls.
- Up/Down — previous/next message; Home/End — first/last loaded message. Nested editors and controls retain their own keys.
- Enter/Space — jump to latest, retry, quoted replies, attachments and reactions. Jump returns focus to the latest message.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `editor` (required) | `ReactNode` |  | Editor node placed in chat composer shell; provide it when composing a new message. |
| `leading` | `ReactNode` |  | Content placed before the main label in chat composer shell; use it for an icon, avatar or other identifier. |
| `top` | `ReactNode` |  | Reply/edit preview above the composer controls. |
| `trailing` | `ReactNode` |  | Content placed after the main label in chat composer shell; use it for metadata or a secondary control. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [ChatThread](https://kit.revido.co/components/chat-thread.md) for the complete composition.

## Examples

### Reply and media

Shows ChatComposerShell in the ChatThread pattern. Use it when composing that part of ChatThread.

Usage fragment · Supply the application values shown below.

```tsx
<ChatComposerShell top={<ChatReplyPreview sender="Jan" text="The welcome screen preview" media="image" onCancel={cancelReply} />} editor={editor} />
```

## Tokens

- `--chat` — Behind the messages of a conversation. Theme: chat.surface. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--chat-incoming` — Received message bubble. Theme: chat.incoming. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--chat-outgoing` — Sent message bubble. Theme: chat.outgoing. (oklch(0.548 0.205 269.41))
- `--chat-outgoing-foreground` — Text in a sent message bubble. (oklch(1 0 75))
- `--chat-outgoing-secondary` — Time, delivery ticks and other small text in a sent message bubble. (color-mix(in srgb, oklch(1 0 75) 92%, oklch(0.548 0.205 269.41)))
- `--chat-success` — Success-tone sent message bubble. Theme: chat.outgoing. (oklch(0.5 0.13 150))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-bubble` — Message bubbles and previews. Theme: chat.radius. (1.25rem)

## Related

- [Avatar](https://kit.revido.co/components/avatar.md)
- [Editor](https://kit.revido.co/components/editor.md)
- [Timeline](https://kit.revido.co/components/timeline.md)
- [Badge](https://kit.revido.co/components/badge.md)
- [Tooltip](https://kit.revido.co/components/tooltip.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `top`, `leading`, `editor`, `trailing`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "top": {
      "x-kit": "node",
      "description": "Reply/edit preview above the composer controls."
    },
    "leading": {
      "x-kit": "node",
      "description": "Content placed before the main label in chat composer shell; use it for an icon, avatar or other identifier."
    },
    "editor": {
      "x-kit": "node",
      "description": "Editor node placed in chat composer shell; provide it when composing a new message."
    },
    "trailing": {
      "x-kit": "node",
      "description": "Content placed after the main label in chat composer shell; use it for metadata or a secondary control."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "editor"
  ]
}
```

## Candidates

- `chat-composer-shell/bubble-states` — Delivery states, retry, deleted, unsupported and unavailable content, and a prepared reply that was not sent. (documented: Prop onOpen is not settable; use component events/actions.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

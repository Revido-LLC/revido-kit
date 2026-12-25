# ChatMessageGroup

> Consecutive bubbles, with an incoming avatar/name or outgoing origin once.

- Status: **beta**
- Category: Data display
- Import: `import { ChatMessageGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/chat-message-group

Consecutive bubbles, with an incoming avatar/name or outgoing origin once. System notices sit between groups.

## When to use

- Use ChatMessageGroup in ChatThread.

## When not to use

- Use ChatThread for the full pattern.

## Keyboard

- Tab — enter the log, current message and message controls.
- Up/Down — previous/next message; Home/End — first/last loaded message. Nested editors and controls retain their own keys.
- Enter/Space — jump to latest, retry, quoted replies, attachments and reactions. Jump returns focus to the latest message.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `direction` (required) | `"in" \| "out"` |  | Incoming or outgoing alignment for chat message group; set it from the message author. |
| `sender` (required) | `string` |  | Sender name shown by chat message group; provide it when a message needs attribution. |
| `avatarSrc` | `string` |  | Sender avatar URL in chat message group; provide it when a sender image is available. |
| `originLabel` | `ReactNode` |  | Consumer-owned attribution shown once above outgoing groups, e.g. You · via phone. |
| `showSender` | `boolean` | `true` | Hide avatar and sender for 1:1 threads; article names remain available to assistive technology. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [ChatThread](https://kit.revido.co/components/chat-thread.md) for the complete composition.

## Examples

### Mixed thread · English

Shows ChatMessageGroup in the ChatThread pattern. Use it when composing that part of ChatThread.

Usage fragment · Supply the application values shown below.

```tsx
<ChatThread messageIds={messages.map(m => m.id)} hasOlder={hasOlder} onLoadOlder={loadOlder}>
  <ChatDaySeparator>Today</ChatDaySeparator>
  <ChatMessageGroup sender="Jan" direction="in">
    <ChatBubble messageId="m1" sender="Jan" time="17:57" direction="in" text="Ready to review." />
  </ChatMessageGroup>
</ChatThread>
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

- Slots: `originLabel`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "direction": {
      "type": "string",
      "enum": [
        "in",
        "out"
      ],
      "description": "Incoming or outgoing alignment for chat message group; set it from the message author."
    },
    "sender": {
      "type": "string",
      "description": "Sender name shown by chat message group; provide it when a message needs attribution."
    },
    "avatarSrc": {
      "type": "string",
      "description": "Sender avatar URL in chat message group; provide it when a sender image is available."
    },
    "showSender": {
      "type": "boolean",
      "description": "Hide avatar and sender for 1:1 threads; article names remain available to assistive technology.",
      "default": true
    },
    "originLabel": {
      "x-kit": "node",
      "description": "Consumer-owned attribution shown once above outgoing groups, e.g. You · via phone."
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
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "direction",
    "sender"
  ]
}
```

## Candidates

- `chat-message-group/bubble-states` — Delivery states, retry, deleted, unsupported and unavailable content, and a prepared reply that was not sent. (documented: Prop onOpen is not settable; use component events/actions.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

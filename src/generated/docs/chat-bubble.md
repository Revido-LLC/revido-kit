# ChatBubble

> One accessible chat article with grouped corners, media, reply and delivery metadata.

- Status: **beta**
- Category: Data display
- Import: `import { ChatBubble } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/chat-bubble

One accessible chat article with grouped corners, media, reply and delivery metadata.
Use in ChatMessageGroup/ChatThread; rich documents use a children slot, not a second editor engine.
Deleted/unsupported states suppress original content, attachments, quotes, reactions and actions.
The look is the same for every channel; show where a conversation comes from in its header.

## When to use

- Use ChatBubble in ChatThread.

## When not to use

- Use ChatThread for the full pattern.

## Keyboard

- Tab — enter the log, current message and message controls.
- Up/Down — previous/next message; Home/End — first/last loaded message. Nested editors and controls retain their own keys.
- Enter/Space — jump to latest, retry, quoted replies, attachments and reactions. Jump returns focus to the latest message.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `direction` (required) | `"in" \| "out"` |  | Incoming or outgoing alignment for chat bubble; set it from the message author. |
| `messageId` (required) | `string` |  | Stable identity shared with ChatThread.messageIds and quoted replies. |
| `sender` (required) | `string` |  | Sender name shown by chat bubble; provide it when a message needs attribution. |
| `accent` | `boolean` | `false` | One inset accent for the currently relevant message; never adds a second border. |
| `actions` | `ReactNode` |  | Reply/react/copy/menu controls. Positioned outside the bubble, never changes layout; name icon-only controls. |
| `attachments` | `readonly ChatAttachment[]` | `[]` | At most four images per bubble; documents and player slots follow the grid. |
| `bodyClassName` | `string` |  | Rich body composition hook; plain text has no paragraph margins or minimum height. |
| `children` | `ReactNode` |  | Rich body, e.g. EditorReadOnly. Supply text or aria-label as its accessible summary. |
| `dateTime` | `string` |  | Machine-readable ISO timestamp for the time element. |
| `deleted` | `boolean` |  | Show the deleted-message treatment in chat bubble; enable it when content has been removed. |
| `draftLabel` | `ReactNode` | `"Not sent"` | Draft only: says that it was not sent. Text or a node. |
| `edited` | `boolean` |  | Mark chat bubble as edited; enable it after a message revision. |
| `footer` | `ReactNode` |  | Content below the body of chat bubble; provide it for timestamps or actions. A draft puts it below the bubble. |
| `header` | `ReactNode` |  | Content above the body of chat bubble; provide it when the message needs a heading or context. |
| `highlighted` | `boolean` |  | Consumer clears this after a quoted-message jump to replay the flash. |
| `media` | `ReactNode` |  | Media attachment type shown by chat bubble; provide it when the message includes an attachment. |
| `onOpen` | `(() => void)` |  | Draft only: makes the text a button, for example to edit it. |
| `onQuoteClick` | `((messageId: string) => void)` |  | Handle quote Click from the chat bubble; provide it when the application needs to respond to that interaction. |
| `onReactionClick` | `((reaction: ChatReaction) => void)` |  | Fallback callback for reaction chips without their own onPress. |
| `onRetry` | `(() => void)` |  | Handle retry from the chat bubble; provide it when the application needs to respond to that interaction. |
| `openLabel` | `string` |  | Draft only: name of that button. |
| `position` | `ChatBubblePosition` | `"single"` | Grouping position of chat bubble; set it for the first, middle or last bubble in a sender run. |
| `quote` | `ChatQuote` |  | Quoted message preview in chat bubble; provide it when the message replies to another item. |
| `reactions` | `readonly ChatReaction[]` | `[]` | Reaction data shown by chat bubble; provide it when users have reacted to the message. |
| `selected` | `boolean` |  | Visual selection state; consumers own multi-select behavior. |
| `status` | `ChatDeliveryStatus \| "draft"` |  | Delivery state shown beside the time. `draft` is a prepared message that has not been sent. |
| `text` | `string` | `""` | Plain text: preserves line breaks and safely linkifies HTTP(S) URLs. |
| `time` | `string` | `""` | Time formatted by the consumer in the thread locale/timezone, e.g. 17:57. Leave out only for a draft. |
| `tone` | `"primary" \| "success" \| "neutral"` | `"primary"` | Semantic outgoing tone, independent of transport. Incoming bubbles stay neutral. |
| `unsupported` | `boolean` |  | Fallback content for an unsupported message in chat bubble; provide it when the message format cannot be rendered. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [ChatThread](https://kit.revido.co/components/chat-thread.md) for the complete composition.

## Examples

### Message actions

Shows ChatBubble in the ChatThread pattern. Use it when composing that part of ChatThread.

Usage fragment · Supply the application values shown below.

```tsx
<ChatBubble messageId="m1" sender="Jan" direction="in" time="17:57" text="See you tomorrow" actions={<ChatMessageActions onReact={openPicker} onReply={reply} replyShortcut onEditShortcut={edit} items={[{ id: "copy", label: "Copy", onPress: copy }]} />} />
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

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`, `header`, `footer`, `media`, `draftLabel`, `actions`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "messageId": {
      "type": "string",
      "description": "Stable identity shared with ChatThread.messageIds and quoted replies."
    },
    "sender": {
      "type": "string",
      "description": "Sender name shown by chat bubble; provide it when a message needs attribution."
    },
    "time": {
      "type": "string",
      "description": "Time formatted by the consumer in the thread locale/timezone, e.g. 17:57. Leave out only for a draft.",
      "default": ""
    },
    "dateTime": {
      "type": "string",
      "description": "Machine-readable ISO timestamp for the time element."
    },
    "direction": {
      "type": "string",
      "enum": [
        "in",
        "out"
      ],
      "description": "Incoming or outgoing alignment for chat bubble; set it from the message author."
    },
    "position": {
      "type": "string",
      "enum": [
        "single",
        "first",
        "middle",
        "last"
      ],
      "description": "Grouping position of chat bubble; set it for the first, middle or last bubble in a sender run.",
      "default": "single"
    },
    "text": {
      "type": "string",
      "description": "Plain text: preserves line breaks and safely linkifies HTTP(S) URLs.",
      "default": ""
    },
    "children": {
      "x-kit": "node",
      "description": "Rich body, e.g. EditorReadOnly. Supply text or aria-label as its accessible summary."
    },
    "bodyClassName": {
      "type": "string",
      "description": "Rich body composition hook; plain text has no paragraph margins or minimum height."
    },
    "tone": {
      "type": "string",
      "enum": [
        "primary",
        "success",
        "neutral"
      ],
      "description": "Semantic outgoing tone, independent of transport. Incoming bubbles stay neutral.",
      "default": "primary"
    },
    "accent": {
      "type": "boolean",
      "description": "One inset accent for the currently relevant message; never adds a second border.",
      "default": false
    },
    "header": {
      "x-kit": "node",
      "description": "Content above the body of chat bubble; provide it when the message needs a heading or context."
    },
    "footer": {
      "x-kit": "node",
      "description": "Content below the body of chat bubble; provide it for timestamps or actions. A draft puts it below the bubble."
    },
    "media": {
      "x-kit": "node",
      "description": "Media attachment type shown by chat bubble; provide it when the message includes an attachment."
    },
    "highlighted": {
      "type": "boolean",
      "description": "Consumer clears this after a quoted-message jump to replay the flash."
    },
    "selected": {
      "type": "boolean",
      "description": "Visual selection state; consumers own multi-select behavior."
    },
    "status": {
      "type": "string",
      "enum": [
        "sending",
        "sent",
        "delivered",
        "read",
        "failed",
        "draft"
      ],
      "description": "Delivery state shown beside the time. `draft` is a prepared message that has not been sent."
    },
    "draftLabel": {
      "x-kit": "node",
      "description": "Draft only: says that it was not sent. Text or a node.",
      "default": "Not sent"
    },
    "openLabel": {
      "type": "string",
      "description": "Draft only: name of that button."
    },
    "edited": {
      "type": "boolean",
      "description": "Mark chat bubble as edited; enable it after a message revision."
    },
    "quote": {
      "type": "object",
      "properties": {
        "messageId": {
          "type": "string"
        },
        "sender": {
          "type": "string"
        },
        "text": {
          "type": "string"
        }
      },
      "required": [
        "messageId",
        "sender",
        "text"
      ],
      "additionalProperties": false,
      "description": "Quoted message preview in chat bubble; provide it when the message replies to another item."
    },
    "reactions": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "emoji": {
            "type": "string"
          },
          "count": {
            "type": "number"
          },
          "selected": {
            "type": "boolean"
          }
        },
        "required": [
          "emoji",
          "count"
        ],
        "additionalProperties": false
      },
      "description": "Reaction data shown by chat bubble; provide it when users have reacted to the message.",
      "default": []
    },
    "attachments": {
      "type": "array",
      "items": {
        "anyOf": [
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "kind": {
                "type": "string",
                "const": "image"
              },
              "src": {
                "type": "string"
              },
              "alt": {
                "type": "string"
              }
            },
            "required": [
              "id",
              "kind",
              "src",
              "alt"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "kind": {
                "type": "string",
                "const": "document"
              },
              "name": {
                "type": "string"
              },
              "size": {
                "type": "string"
              }
            },
            "required": [
              "id",
              "kind",
              "name"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "kind": {
                "type": "string",
                "enum": [
                  "audio",
                  "video"
                ]
              },
              "label": {
                "type": "string"
              },
              "children": {
                "x-kit": "node"
              },
              "unavailable": {
                "type": "boolean"
              }
            },
            "required": [
              "id",
              "kind",
              "label"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "kind": {
                "type": "string",
                "const": "unavailable"
              },
              "label": {
                "type": "string"
              }
            },
            "required": [
              "id",
              "kind"
            ],
            "additionalProperties": false
          }
        ]
      },
      "description": "At most four images per bubble; documents and player slots follow the grid.",
      "default": []
    },
    "deleted": {
      "type": "boolean",
      "description": "Show the deleted-message treatment in chat bubble; enable it when content has been removed."
    },
    "unsupported": {
      "type": "boolean",
      "description": "Fallback content for an unsupported message in chat bubble; provide it when the message format cannot be rendered."
    },
    "actions": {
      "x-kit": "node",
      "description": "Reply/react/copy/menu controls. Positioned outside the bubble, never changes layout; name icon-only controls."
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
    "messageId",
    "sender",
    "direction"
  ]
}
```

### Events

```json
[
  {
    "name": "onReactionClick",
    "payload": {
      "type": "object",
      "properties": {
        "emoji": {
          "type": "string"
        },
        "count": {
          "type": "number"
        },
        "selected": {
          "type": "boolean"
        }
      },
      "required": [
        "emoji",
        "count"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onOpen",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onRetry",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onQuoteClick",
    "payload": {
      "type": "string"
    }
  }
]
```

## Candidates

- `chat-bubble/mixed-thread-nederlands` — Complete Dutch catalog via KitProvider.messages, Dutch consumer copy and explicit Europe/Amsterdam grouping/timezone.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onReactionClick.payload.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onReactionClick` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
- `onRetry` — Event handlers are not settable props; use component events/actions with an app binding.
- `onQuoteClick` — Event handlers are not settable props; use component events/actions with an app binding.
- `reactions[].onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `attachments[].onOpen` — Event handlers are not settable props; use component events/actions with an app binding.

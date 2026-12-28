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
| `direction` (required) | `"in" \| "out"` |  | Received (`in`) or sent (`out`). |
| `messageId` (required) | `string` |  | Stable identity shared with ChatThread.messageIds and quoted replies. |
| `sender` (required) | `string` |  | Sender name, read out with the message. |
| `accent` | `boolean` | `false` | One inset accent for the currently relevant message; never adds a second border. |
| `actions` | `ReactNode` |  | Reply/react/copy/menu controls. Positioned outside the bubble, never changes layout; name icon-only controls. |
| `attachments` | `readonly ChatAttachment[]` | `[]` | At most four images per bubble; documents and player slots follow the grid. |
| `bodyClassName` | `string` |  | Rich body composition hook; plain text has no paragraph margins or minimum height. |
| `children` | `ReactNode` |  | Rich body, e.g. EditorReadOnly. Supply text or aria-label as its accessible summary. |
| `dateTime` | `string` |  | Machine-readable ISO timestamp for the time element. |
| `deleted` | `boolean` |  | Say that the message was deleted. |
| `draftLabel` | `ReactNode` | `"Not sent"` | Draft only: says that it was not sent. Text or a node. |
| `edited` | `boolean` |  | Show "edited" beside the time. |
| `footer` | `ReactNode` |  | Content below the text. A draft puts it below the bubble. |
| `header` | `ReactNode` |  | Heading or context above the text. |
| `highlighted` | `boolean` |  | Consumer clears this after a quoted-message jump to replay the flash. |
| `media` | `ReactNode` |  | Your own media above the text; use `attachments` for photos and files. |
| `onOpen` | `(() => void)` |  | Draft only: makes the text a button, for example to edit it. |
| `onQuoteClick` | `((messageId: string) => void)` |  | Go to the quoted message. |
| `onReactionClick` | `((reaction: ChatReaction) => void)` |  | Fallback callback for reaction chips without their own onPress. |
| `onRetry` | `(() => void)` |  | Send a failed message again. |
| `openLabel` | `string` |  | Draft only: name of that button. |
| `position` | `ChatBubblePosition` | `"single"` | Place in a run of messages from one sender. |
| `quote` | `ChatQuote` |  | The message this one answers. |
| `reactions` | `readonly ChatReaction[]` | `[]` | Reactions under the bubble. |
| `selected` | `boolean` |  | Visual selection state; consumers own multi-select behavior. |
| `status` | `ChatDeliveryStatus \| "draft"` |  | Delivery state shown beside the time. `draft` is a prepared message that has not been sent. |
| `text` | `string` | `""` | Plain text: preserves line breaks and safely linkifies HTTP(S) URLs. |
| `time` | `string` | `""` | Time formatted by the consumer in the thread locale/timezone, e.g. 17:57. Leave out only for a draft. |
| `tone` | `"primary" \| "success" \| "neutral"` | `"primary"` | Semantic outgoing tone, independent of transport. Incoming bubbles stay neutral. |
| `unsupported` | `boolean` |  | Say that this kind of message cannot be shown. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

See [ChatThread](https://kit.revido.co/components/chat-thread.md) for the complete composition.

## Examples

### Bubble states

Shows ChatBubble in the ChatThread pattern. Use it when composing that part of ChatThread.

Usage fragment · Supply the application values shown below.

```tsx
<ChatThread messageIds={["m1"]} className="h-(--size-step-72)">
  <ChatBubble messageId="m1" sender="You" direction="out" time="17:57" text="Your order is on its way." status="read" />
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
      "description": "Sender name, read out with the message."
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
      "description": "Received (`in`) or sent (`out`)."
    },
    "position": {
      "type": "string",
      "enum": [
        "single",
        "first",
        "middle",
        "last"
      ],
      "description": "Place in a run of messages from one sender.",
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
      "description": "Heading or context above the text."
    },
    "footer": {
      "x-kit": "node",
      "description": "Content below the text. A draft puts it below the bubble."
    },
    "media": {
      "x-kit": "node",
      "description": "Your own media above the text; use `attachments` for photos and files."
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
      "description": "Show \"edited\" beside the time."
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
      "description": "The message this one answers."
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
      "description": "Reactions under the bubble.",
      "default": []
    },
    "attachments": {
      "type": "array",
      "items": {
        "oneOf": [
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
              "src": {
                "type": "string",
                "description": "Address of the recording. A new address is a new recording, unless `recordingId` says otherwise. The server must accept range requests, or a browser can only play from the start. Without it the player says that the audio is unavailable."
              },
              "name": {
                "type": "string",
                "description": "File name, used for the download."
              },
              "duration": {
                "type": "number",
                "description": "Length in seconds, when you know it. Shown before the file is loaded; the file's own length replaces it."
              },
              "peaks": {
                "type": "array",
                "items": {
                  "type": "number"
                },
                "description": "Loudness from start to end, in any scale and number: draws the real waveform. `readAudioWave` measures it. Without it the track is even."
              },
              "preload": {
                "type": "string",
                "enum": [
                  "none",
                  "metadata",
                  "auto"
                ],
                "description": "What the browser may load before the first press. Keep \"none\" in a list or chat: browsers stop loading after some dozens of players on one page."
              },
              "downloadHref": {
                "type": "string",
                "description": "Shows a download button that opens this address. Browsers save a file of another site only when its server says `Content-Disposition: attachment`; without that it opens in a new tab."
              },
              "id": {
                "type": "string"
              },
              "kind": {
                "type": "string",
                "const": "audio"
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
                "const": "video"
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
      "description": "Say that the message was deleted."
    },
    "unsupported": {
      "type": "boolean",
      "description": "Say that this kind of message cannot be shown."
    },
    "actions": {
      "x-kit": "node",
      "description": "Reply/react/copy/menu controls. Positioned outside the bubble, never changes layout; name icon-only controls."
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

- `chat-bubble/bubble-states` — Delivery states, retry, missing content and an unsent reply.
- `chat-bubble/mixed-thread-nederlands` — Complete Dutch catalog via KitProvider.messages, Dutch consumer copy and explicit Europe/Amsterdam grouping/timezone.
- `chat-bubble/voice-and-video` — Audio with a `src` plays in AudioPlayer. Audio without one, and video, show what you pass as `children`: your own player, a thumbnail or a wait; no network or media session is owned by the Kit.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onReactionClick.payload.onPress` — Event handler; use component events/actions with an app binding.
- `onReactionClick` — Event handler; use component events/actions with an app binding.
- `onOpen` — Event handler; use component events/actions with an app binding.
- `onRetry` — Event handler; use component events/actions with an app binding.
- `onQuoteClick` — Event handler; use component events/actions with an app binding.
- `reactions[].onPress` — Event handler; use component events/actions with an app binding.
- `attachments[].onOpen` — Event handler; use component events/actions with an app binding.
- `attachments[].onDownload` — Event handler; use component events/actions with an app binding.
- `attachments[].onPlay` — Event handler; use component events/actions with an app binding.
- `attachments[].onPause` — Event handler; use component events/actions with an app binding.
- `attachments[].onEnded` — Event handler; use component events/actions with an app binding.
- `attachments[].onError` — Event handler; use component events/actions with an app binding.

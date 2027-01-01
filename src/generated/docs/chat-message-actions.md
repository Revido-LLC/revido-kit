# ChatMessageActions

> Bubble hover/focus actions with quick reactions, replies, consumer menu items and touch long-press.

- Status: **beta**
- Category: Actions
- Import: `import { ChatMessageActions } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/chat-message-actions

Bubble action toolbar. Put in ChatBubble.actions; touch long-press opens the same Kit menu. Not a persistence API.

## When to use

- Place in ChatBubble.actions; the bubble owns absolute positioning without reflow.
- Pass items with consumer labels and callbacks for copy, edit, delete, forward or info.
- Disabled controls explain their reason; menu reasons stay visible on touch and have hover tooltips.
- Optional R/E shortcuts apply only when the article itself is focused; nested inputs and controls keep their keys.

## When not to use

- Conversation-level actions use a header Menu.

## Keyboard

- Focus a bubble, then Tab to React, Reply and More.
- Enter/Space opens More; arrows navigate; Escape dismisses.
- Hold a bubble on touch for 500ms to open all actions; moving to scroll cancels.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `readonly ChatMessageAction[]` | `[]` | Consumer menu items: copy, edit, delete, forward, info, etc. |
| `moreLabel` | `string` |  | Text for the more control in the chat message actions; customize it for the surrounding action. |
| `onEditShortcut` | `(() => void)` |  | Opt in to E on the focused bubble; connect to the same consumer edit action. |
| `onReact` | `(() => void)` |  | Handle react from the chat message actions; provide it when the application needs to respond to that interaction. |
| `onReply` | `(() => void)` |  | Handle reply from the chat message actions; provide it when the application needs to respond to that interaction. |
| `reactDisabled` | `boolean` |  | Disable the react action in the chat message actions; use when that action is unavailable. |
| `reactDisabledReason` | `string` |  | Explanation of the react Disabled state; provide it when users need to know why the action is unavailable. |
| `reactLabel` | `string` |  | Text for the react control in the chat message actions; customize it for the surrounding action. |
| `replyDisabled` | `boolean` |  | Disable the reply action in the chat message actions; use when that action is unavailable. |
| `replyDisabledReason` | `string` |  | Explanation of the reply Disabled state; provide it when users need to know why the action is unavailable. |
| `replyLabel` | `string` |  | Text for the reply control in the chat message actions; customize it for the surrounding action. |
| `replyShortcut` | `boolean` |  | Opt in to R on the focused bubble. Never intercepts nested controls/editors. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
"use client";

import { ChatMessageActions, toast } from "@revido/kit";

export function Example() {
  return (
    <ChatMessageActions onReply={() => toast("Reply")} items={[{ id: "copy", label: "Copy", onPress: () => toast("Copied") }]} />
  );
}
```

## Examples

### Message actions

Shows message actions with ChatMessageActions. Use it to place in ChatBubble.actions; the bubble owns absolute positioning without reflow.

Usage fragment · Supply the application values shown below.

```tsx
<ChatBubble messageId="m1" sender="Jan" direction="in" time="17:57" text="See you tomorrow" actions={<ChatMessageActions onReact={openPicker} onReply={reply} replyShortcut onEditShortcut={edit} items={[{ id: "copy", label: "Copy", onPress: copy }]} />} />
```

### Disabled actions

Shows disabled actions with ChatMessageActions. Use it to place in ChatBubble.actions; the bubble owns absolute positioning without reflow.

Usage fragment · Supply the application values shown below.

```tsx
<ChatMessageActions onReply={reply} replyDisabled replyDisabledReason="Conversation is archived" />
```

## Related

- [ChatBubble](https://kit.revido.co/components/chat-bubble.md)
- [ChatReactionPicker](https://kit.revido.co/components/chat-reaction-picker.md)
- [ChatReplyPreview](https://kit.revido.co/components/chat-reply-preview.md)
- [Menu](https://kit.revido.co/components/menu.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "reactDisabled": {
      "type": "boolean",
      "description": "Disable the react action in the chat message actions; use when that action is unavailable."
    },
    "reactDisabledReason": {
      "type": "string",
      "description": "Explanation of the react Disabled state; provide it when users need to know why the action is unavailable."
    },
    "replyDisabled": {
      "type": "boolean",
      "description": "Disable the reply action in the chat message actions; use when that action is unavailable."
    },
    "replyDisabledReason": {
      "type": "string",
      "description": "Explanation of the reply Disabled state; provide it when users need to know why the action is unavailable."
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "label": {
            "type": "string"
          },
          "disabled": {
            "type": "boolean"
          },
          "disabledReason": {
            "type": "string"
          },
          "tone": {
            "type": "string",
            "enum": [
              "default",
              "danger"
            ]
          },
          "shortcut": {
            "type": "string"
          },
          "leading": {
            "oneOf": [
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
            ]
          }
        },
        "required": [
          "id",
          "label"
        ],
        "additionalProperties": false
      },
      "description": "Consumer menu items: copy, edit, delete, forward, info, etc.",
      "default": []
    },
    "replyShortcut": {
      "type": "boolean",
      "description": "Opt in to R on the focused bubble. Never intercepts nested controls/editors."
    },
    "reactLabel": {
      "type": "string",
      "description": "Text for the react control in the chat message actions; customize it for the surrounding action."
    },
    "replyLabel": {
      "type": "string",
      "description": "Text for the reply control in the chat message actions; customize it for the surrounding action."
    },
    "moreLabel": {
      "type": "string",
      "description": "Text for the more control in the chat message actions; customize it for the surrounding action."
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
    "name": "onReact",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onReply",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onEditShortcut",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `chat-message-actions/sample` — A short, complete ChatMessageActions.
- `chat-message-actions/disabled-actions` — Shows disabled actions with ChatMessageActions. Use it to place in ChatBubble.actions; the bubble owns absolute positioning without reflow.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onReact` — Event handler; use component events/actions with an app binding.
- `onReply` — Event handler; use component events/actions with an app binding.
- `items[].onPress` — Event handler; use component events/actions with an app binding.
- `onEditShortcut` — Event handler; use component events/actions with an app binding.

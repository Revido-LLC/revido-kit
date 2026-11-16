# ChatMessageActions

> Bubble hover/focus actions with quick reactions, replies, consumer menu items and touch long-press.

- Status: **beta**
- Category: Actions
- Import: `import { ChatMessageActions } from "@revido-llc/kit";`
- Live docs: /design/components/chat-message-actions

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
| `moreLabel` | `string` |  |  |
| `onEditShortcut` | `(() => void)` |  | Opt in to E on the focused bubble; connect to the same consumer edit action. |
| `onReact` | `(() => void)` |  |  |
| `onReply` | `(() => void)` |  |  |
| `reactDisabled` | `boolean` |  |  |
| `reactDisabledReason` | `string` |  |  |
| `reactLabel` | `string` |  |  |
| `replyDisabled` | `boolean` |  |  |
| `replyDisabledReason` | `string` |  |  |
| `replyLabel` | `string` |  |  |
| `replyShortcut` | `boolean` |  | Opt in to R on the focused bubble. Never intercepts nested controls/editors. |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |

## Examples

### Message actions

```tsx
<ChatBubble messageId="m1" sender="Jan" direction="in" time="17:57" text="See you tomorrow" actions={<ChatMessageActions onReact={openPicker} onReply={reply} replyShortcut onEditShortcut={edit} items={[{ id: "copy", label: "Copy", onPress: copy }]} />} />
```

### Disabled actions

```tsx
<ChatMessageActions onReply={reply} replyDisabled replyDisabledReason="Conversation is archived" />
```

## Related

- ChatBubble (not in the Kit yet)
- [ChatReactionPicker](/design/components/chat-reaction-picker.md)
- [ChatReplyPreview](/design/components/chat-reply-preview.md)
- [Menu](/design/components/menu.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "reactDisabled": {
      "type": "boolean"
    },
    "reactDisabledReason": {
      "type": "string"
    },
    "replyDisabled": {
      "type": "boolean"
    },
    "replyDisabledReason": {
      "type": "string"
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
                      "x"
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
      "type": "string"
    },
    "replyLabel": {
      "type": "string"
    },
    "moreLabel": {
      "type": "string"
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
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

- `chat-message-actions/message-actions` — Message actions (documented: Prop actions is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onReact` — Event handlers are not settable props; use component events/actions with an app binding.
- `onReply` — Event handlers are not settable props; use component events/actions with an app binding.
- `items[].onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onEditShortcut` — Event handlers are not settable props; use component events/actions with an app binding.

# ConversationEmpty

> A greeting and optional starter prompts before a conversation has messages.

- Status: **beta**
- Category: Feedback
- Import: `import { ConversationEmpty } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/conversation-empty

Greeting and starter prompts at the beginning of a conversation. Use before
any messages exist; use EmptyState for an empty list or search result.

## When to use

- Welcome someone at the start of a conversation.
- Offer a few concrete prompts to help them begin.

## When not to use

- An empty list or search result uses EmptyState.
- A thread with messages uses Conversation.

## Keyboard

- Tab — focus each starter prompt
- Enter / Space — choose a prompt

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `ReactNode` |  | Greeting or question, one line. |
| `align` | `"start" \| "center"` | `"start"` | `start` reads like the top of a document; `center` suits a small panel. |
| `description` | `ReactNode` |  | One supporting sentence. |
| `icon` | `LucideIcon \| "bell" \| "check" \| "chevron-down" \| "chevron-left" \| "chevron-right" \| "chevron-up" \| "circle-help" \| "clipboard" \| "file-text" \| "flag" \| "fold…` | `the sparkles icon` | Mark above the title. |
| `onSuggestion` | `((suggestion: ConversationSuggestion) => void)` |  | Called with the pressed suggestion. The list renders only when this is set and there is at least one suggestion. |
| `suggestions` | `readonly ConversationSuggestion[]` |  | Starter prompts; show at most four. |
| `suggestionsLabel` | `string` | `"Suggestions"` | Accessible name of the suggestion list. Pass a translation for non-English UIs. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Start of a conversation

A greeting with three starter prompts for a new thread.

Usage fragment · Supply the application values shown below.

```tsx
<ConversationEmpty title="What can I help you move forward?" description="Ask about projects, clients, meetings or documents." suggestions={[{ label: "Summarize my projects" }, { label: "Find a client" }, { label: "Prepare for a meeting" }]} onSuggestion={handleSuggestion} />
```

### Centered in a panel

A centered greeting suits a compact conversation panel.

Usage fragment · Supply the application values shown below.

```tsx
<ConversationEmpty align="center" title="Ask a question" description="Start with a project or client." suggestions={[{ label: "Summarize my projects" }]} onSuggestion={handleSuggestion} />
```

### Without suggestions

Use a short greeting when prompts would repeat nearby actions.

Usage fragment · Supply the application values shown below.

```tsx
<ConversationEmpty title="Start a conversation" description="Ask about the work on your desk." />
```

### New Rev chat with composer

The empty greeting occupies the same readable Conversation column as its footer composer in a new chat.

Usage fragment · Supply the application values shown below.

```tsx
<Conversation footer={<EditorComposer aria-label="Ask Rev" sendAction={{ label: "Send", onPress: send }} />}><ConversationEmpty title="What can I help you move forward?" suggestions={suggestions} onSuggestion={startPrompt} /></Conversation>
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)

## Related

- [Conversation](https://kit.revido.co/components/conversation.md)
- [EmptyState](https://kit.revido.co/components/empty-state.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `description`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "icon": {
      "anyOf": [
        {
          "$ref": "#/definitions/shared1"
        },
        {
          "$ref": "#/definitions/shared2"
        }
      ],
      "description": "Mark above the title."
    },
    "title": {
      "x-kit": "node",
      "description": "Greeting or question, one line."
    },
    "description": {
      "x-kit": "node",
      "description": "One supporting sentence."
    },
    "suggestions": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Stable key; defaults to the label."
          },
          "label": {
            "type": "string",
            "description": "The prompt text, shown on the button and passed back on press."
          },
          "icon": {
            "anyOf": [
              {
                "$ref": "#/definitions/shared1"
              },
              {
                "$ref": "#/definitions/shared2"
              }
            ],
            "description": "Leading icon."
          }
        },
        "required": [
          "label"
        ],
        "additionalProperties": false
      },
      "description": "Starter prompts; show at most four."
    },
    "suggestionsLabel": {
      "type": "string",
      "description": "Accessible name of the suggestion list. Pass a translation for non-English UIs.",
      "default": "Suggestions"
    },
    "align": {
      "type": "string",
      "enum": [
        "start",
        "center"
      ],
      "description": "`start` reads like the top of a document; `center` suits a small panel.",
      "default": "start"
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
    "title"
  ],
  "definitions": {
    "shared1": {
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
        "revido-assistant",
        "search",
        "settings",
        "sparkles",
        "trash-2",
        "user",
        "users",
        "x"
      ]
    },
    "shared2": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
    }
  }
}
```

### Events

```json
[
  {
    "name": "onSuggestion",
    "payload": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "Stable key; defaults to the label."
        },
        "label": {
          "type": "string",
          "description": "The prompt text, shown on the button and passed back on press."
        },
        "icon": {
          "anyOf": [
            {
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
                "revido-assistant",
                "search",
                "settings",
                "sparkles",
                "trash-2",
                "user",
                "users",
                "x"
              ]
            },
            {
              "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
            }
          ],
          "description": "Leading icon."
        }
      },
      "required": [
        "label"
      ],
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `conversation-empty/without-suggestions` — Use a short greeting when prompts would repeat nearby actions.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `icon` — Function/render prop requires application code; it is not a literal or binding.
- `suggestions[].icon` — Function/render prop requires application code; it is not a literal or binding.
- `onSuggestion.payload.icon` — Function/render prop requires application code; it is not a literal or binding.
- `onSuggestion` — Event handlers are not settable props; use component events/actions with an app binding.

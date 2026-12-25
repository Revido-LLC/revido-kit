# MessagePreview

> A prepared message with editable prose and always-visible supporting content.

- Status: **beta**
- Category: Data display
- Import: `import { MessagePreview } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/message-preview

A prepared message on its own, outside a conversation. It is the draft bubble of
ChatBubble status="draft"; use that one between other messages.
Consumers own provenance, pricing, drafts and every action.

## When to use

- Review a prepared reply before an explicit action

## When not to use

- Sent chat messages: use ChatBubble

## Keyboard

- Tab reaches the message and its separate actions
- Enter or Space opens the message

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `text` (required) | `string` |  | Text rendered by message preview; provide it when showing the message or preview content. |
| `actions` | `ReactNode` |  | Action controls shown by message preview; provide them when the preview offers available operations. |
| `density` | `"compact" \| "comfortable"` | `"comfortable"` | Row spacing for the message preview; use compact in dense lists and default or comfortable where space allows. |
| `details` | `ReactNode` |  | Secondary details displayed by message preview; provide them when the main text needs more context. |
| `heading` | `ReactNode` |  | Heading shown by message preview; provide it when the preview needs a named section. |
| `isDisabled` | `boolean` |  | Disable interaction with the message preview; use it when the action is unavailable. |
| `notice` | `ReactNode` |  | Notice content shown by message preview; provide it when the message has a contextual warning. |
| `onOpen` | `(() => void)` |  | Handle open from the message preview; provide it when the application needs to respond to that interaction. |
| `openLabel` | `string` |  | Text for the open control in the message preview; customize it for the surrounding action. |
| `supporting` | `ReactNode` |  | Never clamped: prices, citations, or other content the person must see before acting. |
| `tone` | `"primary" \| "success" \| "neutral"` | `"primary"` | Semantic colour treatment for the message preview; choose it to convey status or action intent. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Compact and comfortable

Shows compact and comfortable with MessagePreview. Use it for review a prepared reply before an explicit action.

Usage fragment · Supply the application values shown below.

```tsx
<MessagePreview text="Prepared reply" supporting="Service: € 208.00" onOpen={open} openLabel="Edit reply" actions={<Button onPress={send}>Send</Button>} />
```

### Pending and failure

Shows pending and failure with MessagePreview. Use it for review a prepared reply before an explicit action.

Usage fragment · Supply the application values shown below.

```tsx
<MessagePreview text="" heading={<span role="status">Writing…</span>} />
```

## Tokens

- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--success-subtle` — Soft success tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.15 150 / 10%) / dark oklch(0.65 0.15 150 / 18%))
- `--radius-dialog` — Dialogs and sheets. (0.625rem)

## Related

- [ChatBubble](https://kit.revido.co/components/chat-bubble.md)
- [Notice](https://kit.revido.co/components/notice.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `heading`, `supporting`, `details`, `actions`, `notice`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "heading": {
      "x-kit": "node",
      "description": "Heading shown by message preview; provide it when the preview needs a named section."
    },
    "text": {
      "type": "string",
      "description": "Text rendered by message preview; provide it when showing the message or preview content."
    },
    "supporting": {
      "x-kit": "node",
      "description": "Never clamped: prices, citations, or other content the person must see before acting."
    },
    "details": {
      "x-kit": "node",
      "description": "Secondary details displayed by message preview; provide them when the main text needs more context."
    },
    "actions": {
      "x-kit": "node",
      "description": "Action controls shown by message preview; provide them when the preview offers available operations."
    },
    "notice": {
      "x-kit": "node",
      "description": "Notice content shown by message preview; provide it when the message has a contextual warning."
    },
    "tone": {
      "type": "string",
      "enum": [
        "primary",
        "success",
        "neutral"
      ],
      "description": "Semantic colour treatment for the message preview; choose it to convey status or action intent.",
      "default": "primary"
    },
    "density": {
      "type": "string",
      "enum": [
        "compact",
        "comfortable"
      ],
      "description": "Row spacing for the message preview; use compact in dense lists and default or comfortable where space allows.",
      "default": "comfortable"
    },
    "openLabel": {
      "type": "string",
      "description": "Text for the open control in the message preview; customize it for the surrounding action."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disable interaction with the message preview; use it when the action is unavailable."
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
    "text"
  ]
}
```

### Events

```json
[
  {
    "name": "onOpen",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `message-preview/compact-and-comfortable` — Shows compact and comfortable with MessagePreview. Use it for review a prepared reply before an explicit action. (documented: Prop onOpen is not settable; use component events/actions.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.

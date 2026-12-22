# ChatReplyPreview

> Compact reply or editing context above a chat composer with a one-line snippet and cancellation.

- Status: **beta**
- Category: Data display
- Import: `import { ChatReplyPreview } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/chat-reply-preview

Reply/edit strip for ChatComposerShell.top. Consumers own the draft and cancel behavior; quotes in messages use ChatBubble.quote.

## When to use

- Place in ChatComposerShell.top while replying or editing.
- Use media to show a named photo/video/audio/document glyph.
- KitProvider.messages translates complete heading/cancel phrases; label and cancelLabel take precedence.

## When not to use

- Message quotes use ChatBubble.quote.

## Keyboard

- Tab to Cancel; Enter/Space calls onCancel.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onCancel` (required) | `() => void` |  | Handle cancel from the chat reply preview; provide it when the application needs to respond to that interaction. |
| `text` (required) | `string` |  | Text rendered by chat reply preview; provide it when showing the message or preview content. |
| `cancelLabel` | `string` |  | Text for the cancel control in the chat reply preview; customize it for the surrounding action. |
| `label` | `string` |  | Overrides the catalog heading and cancel button name. |
| `media` | `"image" \| "video" \| "audio" \| "document"` |  | Media attachment type shown by chat reply preview; provide it when the message includes an attachment. |
| `sender` | `string` | `""` | Sender name shown by chat reply preview; provide it when a message needs attribution. |
| `variant` | `"reply" \| "edit"` | `"reply"` | Visual treatment for the chat reply preview; choose the variant that matches its context and emphasis. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Reply and media

Shows reply and media with ChatReplyPreview. Use it to place in ChatComposerShell.top while replying or editing.

Usage fragment · Supply the application values shown below.

```tsx
<ChatComposerShell top={<ChatReplyPreview sender="Jan" text="The welcome screen preview" media="image" onCancel={cancelReply} />} editor={editor} />
```

### Dutch reply and editing

Shows dutch reply and editing with ChatReplyPreview. Use it to place in ChatComposerShell.top while replying or editing.

Usage fragment · Supply the application values shown below.

```tsx
<ChatReplyPreview variant="edit" text={draft} onCancel={cancelEditing} />
```

## Related

- [ChatComposerShell](https://kit.revido.co/components/chat-composer-shell.md)
- [ChatBubble](https://kit.revido.co/components/chat-bubble.md)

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
    "variant": {
      "type": "string",
      "enum": [
        "reply",
        "edit"
      ],
      "description": "Visual treatment for the chat reply preview; choose the variant that matches its context and emphasis.",
      "default": "reply"
    },
    "sender": {
      "type": "string",
      "description": "Sender name shown by chat reply preview; provide it when a message needs attribution.",
      "default": ""
    },
    "text": {
      "type": "string",
      "description": "Text rendered by chat reply preview; provide it when showing the message or preview content."
    },
    "media": {
      "type": "string",
      "enum": [
        "image",
        "video",
        "audio",
        "document"
      ],
      "description": "Media attachment type shown by chat reply preview; provide it when the message includes an attachment."
    },
    "label": {
      "type": "string",
      "description": "Overrides the catalog heading and cancel button name."
    },
    "cancelLabel": {
      "type": "string",
      "description": "Text for the cancel control in the chat reply preview; customize it for the surrounding action."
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
    "name": "onCancel",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `chat-reply-preview/reply-and-media` — Shows reply and media with ChatReplyPreview. Use it to place in ChatComposerShell.top while replying or editing.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onCancel` — Event handlers are not settable props; use component events/actions with an app binding.

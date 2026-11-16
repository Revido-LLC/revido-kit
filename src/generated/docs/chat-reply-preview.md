# ChatReplyPreview

> Compact reply or editing context above a chat composer with a one-line snippet and cancellation.

- Status: **beta**
- Category: Data display
- Import: `import { ChatReplyPreview } from "@revido-llc/kit";`
- Live docs: /design/components/chat-reply-preview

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
| `onCancel` (required) | `() => void` |  |  |
| `text` (required) | `string` |  |  |
| `cancelLabel` | `string` |  |  |
| `label` | `string` |  | Overrides the catalog heading and cancel button name. |
| `media` | `"image" \| "video" \| "audio" \| "document"` |  |  |
| `sender` | `string` | `""` |  |
| `variant` | `"reply" \| "edit"` | `"reply"` |  |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |

## Examples

### Reply and media

```tsx
<ChatComposerShell top={<ChatReplyPreview sender="Jan" text="The welcome screen preview" media="image" onCancel={cancelReply} />} editor={editor} />
```

### Dutch reply and editing

```tsx
<ChatReplyPreview variant="edit" text={draft} onCancel={cancelEditing} />
```

## Related

- ChatComposerShell (not in the Kit yet)
- ChatBubble (not in the Kit yet)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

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
      "default": "reply"
    },
    "sender": {
      "type": "string",
      "default": ""
    },
    "text": {
      "type": "string"
    },
    "media": {
      "type": "string",
      "enum": [
        "image",
        "video",
        "audio",
        "document"
      ]
    },
    "label": {
      "type": "string",
      "description": "Overrides the catalog heading and cancel button name."
    },
    "cancelLabel": {
      "type": "string"
    },
    "children": {
      "x-kit": "node"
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

- `chat-reply-preview/reply-and-media` — Reply and media

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onCancel` — Event handlers are not settable props; use component events/actions with an app binding.

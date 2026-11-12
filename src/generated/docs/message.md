# Message

> A conversation turn with text, sent file cards, and a consistent time and actions row.

- Status: **beta**
- Category: Data display
- Import: `import { Message, MessageMark, MessageCopyButton, MessageEditButton } from "@revido-llc/kit";`
- Live docs: /design/components/message

One turn in a conversation. Use for assistant replies and quiet user bubbles;
use TypingIndicator before the assistant has begun a reply.

## When to use

- Show a user turn or assistant reply in a conversation transcript.
- Keep sent files below the text and place the time in one quiet row.

## When not to use

- Before the first words of a reply, use TypingIndicator.
- For a standalone notice outside a conversation, use Callout.

## Keyboard

- Tab — focus sent files and supplied actions.
- Enter or Space — activate a focused action.
- Enter in an inline editor — submit it, when the editor sends on Enter.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The message content: text, tables, cards, work steps. Blocks stack with a small gap. |
| `from` (required) | `"user" \| "assistant"` |  | Who wrote it. `user`: a quiet right-aligned bubble. `assistant`: full width on the left. |
| `actions` | `ReactNode` |  | Quiet actions in the message's meta row, for example copy or retry under an assistant reply, or `MessageEditButton` under a user message. Revealed on hover or keyboard focus, always visible on touch screens. |
| `attachments` | `readonly AttachmentItem[]` |  | Read-only files belonging to this turn. |
| `attachmentsLabel` | `string` | `"Attachments"` | Accessible name for the sent file row. Pass a translation for non-English UIs. |
| `attachmentTypeLabel` | `((item: AttachmentItem) => string)` | `derived from MIME type and extension` | File kind shown on sent cards. Pass a translation for non-English UIs. |
| `author` | `string` | `"Assistant" for assistant, "You" for user` | Name shown above a visible-identity assistant message and included in the article's accessible name. Pass a translation for non-English UIs. |
| `avatar` | `ReactNode` | `` `<MessageMark />`. `null` removes the column. Ignored for a user message. `` | Mark in the leading column of an assistant message, for example `<Avatar />`. |
| `cancelledLabel` | `string` | `"This response was cancelled. Any visible text is a saved partial response."` | Status line of a cancelled message. Pass a translation for non-English UIs. |
| `continued` | `boolean` | `false` | Follows another message from the same author: when identity is shown, the mark is hidden but keeps its column, and the name is only read by screen readers. |
| `copyText` | `string \| (() => string)` |  | Text for a built-in copy action, evaluated on press when passed as a function. Shown before `actions` for an assistant message; ignored for user and streaming messages. |
| `editor` | `ReactNode` |  | Inline editor shown in place of a user message while it is being edited, for example an EditorComposer prefilled with the message. Ignored for an assistant message. |
| `failedLabel` | `string` | `"This response did not finish. Review what was saved before retrying."` | Status line of a failed message. Pass a translation for non-English UIs. |
| `identity` | `"shown" \| "hidden"` | `"shown"` | Show the assistant mark and visible author, or start its body flush left. Ignored for user messages. |
| `moreAttachmentsLabel` | `((count: number) => string)` | `` (count) => `+${count} more` `` | Label for files beyond the first four. Pass a translation for non-English UIs. |
| `now` | `Date` | `new Date()` | The current time, for deciding "today" and for tests. |
| `onOpenAttachment` | `((item: AttachmentItem) => void)` |  | Open a sent file in an application-owned preview. |
| `origin` | `ReactNode` |  | Where the message came from when it was not written here, for example "From Slack". |
| `sentAt` | `string` |  | ISO time the message was sent. No time is shown when it is missing or not a valid date. |
| `status` | `MessageStatus` | `"complete"` | `streaming` marks the message busy; `cancelled` and `failed` add a status line under the content. |
| `timeZone` | `string` | `the browser zone` | IANA zone for the shown time. |
| `className` | `string` |  |  |

## Examples

### Text with two files

The user text stays in its bubble; sent file cards follow below it.

```tsx
<Message from="user" attachments={message.attachments} onOpenAttachment={setPreviewItem}><p>Summarise the report and notes.</p></Message>
```

### File-only turn

A file-only user turn shows cards and time without an empty bubble.

```tsx
<Message from="user" sentAt={message.sentAt} attachments={message.attachments}>{null}</Message>
```

### Copy a reply

A reply without its visible identity keeps time, copy and retry together beneath the text.

```tsx
<Message from="assistant" identity="hidden" author="Rev" sentAt={reply.sentAt} copyText={reply.text} actions={<Button variant="ghost" size="icon-sm" aria-label="Retry" onPress={retry}><RotateCcw /></Button>}><p>{reply.text}</p></Message>
```

### User message being edited

An edit action under the user's own message swaps the bubble for a prefilled composer; Cancel restores it and Save and resend replaces the message.

```tsx
<Message from="user" actions={<MessageEditButton onPress={startEditing} />} editor={editing ? <EditorComposer aria-label="Edit message" value={draft} onChange={({ json }) => setDraft(json)} onSubmit={resend} sendAction={{ onPress: resend, label: "Save and resend" }} footer={{ left: <Button variant="ghost" size="sm" onPress={cancel}>Cancel</Button> }} /> : undefined}><p>{message.text}</p></Message>
```

### Image thumbnail

A preview URL turns an image attachment into a rounded thumbnail.

```tsx
<Message from="user" attachments={[{ id: "image", name: "sketch.svg", type: "image/svg+xml", size: 2048, previewUrl: file.previewUrl }]}><p>What is in this sketch?</p></Message>
```

### Continued and stopped

A continuation keeps its column while a cancelled reply explains the saved partial text.

```tsx
<Message from="assistant" continued status="cancelled" sentAt={reply.sentAt}><p>{reply.partialText}</p></Message>
```

## Tokens

- `--muted` — Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--secondary` — Secondary (neutral) control fill. Dark: one step above popovers, so it still shows in dialogs, sheets and menus. (oklch(0.95 0.0029 75) / dark oklch(0.31 0.007 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--warning` — warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--radius-card` — Cards and panels. (0.5rem)
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)

## Related

- [Conversation](/design/components/conversation.md)
- [AttachmentCard](/design/components/attachment-card.md)
- [Prose](/design/components/prose.md)
- [TypingIndicator](/design/components/typing-indicator.md)
- [WorkSteps](/design/components/work-steps.md)
- [Avatar](/design/components/avatar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `children`, `avatar`, `origin`, `actions`, `editor`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "from": {
      "type": "string",
      "enum": [
        "user",
        "assistant"
      ],
      "description": "Who wrote it. `user`: a quiet right-aligned bubble. `assistant`: full width on the left."
    },
    "children": {
      "x-kit": "node",
      "description": "The message content: text, tables, cards, work steps. Blocks stack with a small gap."
    },
    "author": {
      "type": "string",
      "description": "Name shown above a visible-identity assistant message and included in the article's accessible name. Pass a translation for non-English UIs.",
      "default": "Assistant"
    },
    "identity": {
      "type": "string",
      "enum": [
        "shown",
        "hidden"
      ],
      "description": "Show the assistant mark and visible author, or start its body flush left. Ignored for user messages.",
      "default": "shown"
    },
    "avatar": {
      "x-kit": "node",
      "description": "Mark in the leading column of an assistant message, for example `<Avatar />`."
    },
    "sentAt": {
      "type": "string",
      "description": "ISO time the message was sent. No time is shown when it is missing or not a valid date."
    },
    "now": {
      "x-kit-unsupported": "Date is a runtime object, not a JSON object.",
      "description": "The current time, for deciding \"today\" and for tests."
    },
    "timeZone": {
      "type": "string",
      "description": "IANA zone for the shown time."
    },
    "origin": {
      "x-kit": "node",
      "description": "Where the message came from when it was not written here, for example \"From Slack\"."
    },
    "continued": {
      "type": "boolean",
      "description": "Follows another message from the same author: when identity is shown, the mark is hidden but keeps its column, and the name is only read by screen readers.",
      "default": false
    },
    "status": {
      "type": "string",
      "enum": [
        "complete",
        "streaming",
        "cancelled",
        "failed"
      ],
      "description": "`streaming` marks the message busy; `cancelled` and `failed` add a status line under the content.",
      "default": "complete"
    },
    "cancelledLabel": {
      "type": "string",
      "description": "Status line of a cancelled message. Pass a translation for non-English UIs.",
      "default": "This response was cancelled. Any visible text is a saved partial response."
    },
    "failedLabel": {
      "type": "string",
      "description": "Status line of a failed message. Pass a translation for non-English UIs.",
      "default": "This response did not finish. Review what was saved before retrying."
    },
    "actions": {
      "x-kit": "node",
      "description": "Quiet actions in the message's meta row, for example copy or retry under an assistant reply, or `MessageEditButton` under a user message. Revealed on hover or keyboard focus, always visible on touch screens."
    },
    "copyText": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
        }
      ],
      "description": "Text for a built-in copy action, evaluated on press when passed as a function. Shown before `actions` for an assistant message; ignored for user and streaming messages."
    },
    "editor": {
      "x-kit": "node",
      "description": "Inline editor shown in place of a user message while it is being edited, for example an EditorComposer prefilled with the message. Ignored for an assistant message."
    },
    "attachments": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Stable identity for list actions."
          },
          "name": {
            "type": "string",
            "description": "File name shown in the chip."
          },
          "type": {
            "type": "string",
            "description": "MIME type, used for the icon and the accessible description."
          },
          "size": {
            "type": "number",
            "description": "Bytes."
          },
          "status": {
            "type": "string",
            "enum": [
              "uploading",
              "ready",
              "error"
            ],
            "description": "`uploading` shows progress; `error` shows `error` text and a retry if `onRetry` is given."
          },
          "progress": {
            "type": "number",
            "description": "0–100 while uploading."
          },
          "error": {
            "type": "string",
            "description": "Explanation of an upload failure."
          },
          "href": {
            "type": "string",
            "description": "Optional link to open or download the file (sent messages)."
          },
          "previewUrl": {
            "type": "string",
            "description": "Optional image preview URL for a sent card or composer chip."
          }
        },
        "required": [
          "id",
          "name",
          "type",
          "size"
        ],
        "additionalProperties": false
      },
      "description": "Read-only files belonging to this turn."
    },
    "attachmentsLabel": {
      "type": "string",
      "description": "Accessible name for the sent file row. Pass a translation for non-English UIs.",
      "default": "Attachments"
    },
    "moreAttachmentsLabel": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Label for files beyond the first four. Pass a translation for non-English UIs."
    },
    "attachmentTypeLabel": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "File kind shown on sent cards. Pass a translation for non-English UIs."
    },
    "className": {
      "type": "string"
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "from",
    "children"
  ]
}
```

### Events

```json
[
  {
    "name": "onOpenAttachment",
    "payload": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "Stable identity for list actions."
        },
        "name": {
          "type": "string",
          "description": "File name shown in the chip."
        },
        "type": {
          "type": "string",
          "description": "MIME type, used for the icon and the accessible description."
        },
        "size": {
          "type": "number",
          "description": "Bytes."
        },
        "status": {
          "type": "string",
          "enum": [
            "uploading",
            "ready",
            "error"
          ],
          "description": "`uploading` shows progress; `error` shows `error` text and a retry if `onRetry` is given."
        },
        "progress": {
          "type": "number",
          "description": "0–100 while uploading."
        },
        "error": {
          "type": "string",
          "description": "Explanation of an upload failure."
        },
        "href": {
          "type": "string",
          "description": "Optional link to open or download the file (sent messages)."
        },
        "previewUrl": {
          "type": "string",
          "description": "Optional image preview URL for a sent card or composer chip."
        }
      },
      "required": [
        "id",
        "name",
        "type",
        "size"
      ],
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `message/conversation/with-an-outline` — The lines stay at the top right of the conversation and reveal the user's questions on hover.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `now` — Date is a runtime object, not a JSON object.
- `copyText` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenAttachment` — Event handlers are not settable props; use component events/actions with an app binding.
- `moreAttachmentsLabel` — Function/render prop requires application code; it is not a literal or binding.
- `attachmentTypeLabel` — Function/render prop requires application code; it is not a literal or binding.

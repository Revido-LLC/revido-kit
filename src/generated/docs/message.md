# Message

> A conversation turn with text, sent file cards, and time and actions floating at its bottom edge.

- Status: **beta**
- Category: Data display
- Import: `import { Message, MessageMark, MessageCopyButton, MessageEditButton, MessageGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/message

One turn in a conversation. Use for assistant replies and raised user cards;
use TypingIndicator before the assistant has begun a reply.

## When to use

- Show a user turn or assistant reply in a conversation transcript.
- Keep sent files below the text and reveal time and actions on hover, focus, or touch tap.

## When not to use

- Before the first words of a reply, use TypingIndicator.
- For a standalone notice outside a conversation, use Callout.

## Keyboard

- Tab — focus sent files and reveal the floating actions.
- Enter or Space — activate a focused action.
- Enter in an inline editor — submit it, when the editor sends on Enter.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The message content: text, tables, cards, work steps. Blocks stack with a small gap. |
| `from` (required) | `"user" \| "assistant"` |  | Who wrote it. `user`: a raised right-aligned card. `assistant`: full width on the left. |
| `actions` | `ReactNode` |  | Quiet actions in the floating toolbar, for example retry under an assistant reply or `MessageEditButton` under a user message. Revealed on hover, keyboard focus, or touch tap. |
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
| `hideTimeRow` | `boolean` | `false` | Suppress the repeated time in a grouped turn. Copy and model remain available. |
| `identity` | `"shown" \| "hidden" \| "inline"` | `"shown"` | Show the assistant mark and visible author, or start its body flush left. Ignored for user messages. |
| `meta` | `"shown" \| "floating"` | `"shown"` | Kept for compatibility. Time and actions float for both values. |
| `model` | `string` |  | Short display name of the model that wrote this message; keep the full name in the supplied action if needed. |
| `moreAttachmentsLabel` | `((count: number) => string)` | `` (count) => `+${count} more` `` | Label for files beyond the first four. Pass a translation for non-English UIs. |
| `now` | `Date` | `new Date()` | The current time, for deciding "today" and for tests. |
| `onOpenAttachment` | `((item: AttachmentItem) => void)` |  | Open a sent file in an application-owned preview. |
| `origin` | `ReactNode` |  | Where the message came from when it was not written here, for example "From Slack". |
| `sentAt` | `string` |  | ISO time the message was sent. No time is shown when it is missing or not a valid date. |
| `status` | `MessageStatus` | `"complete"` | `streaming` marks the message busy; `cancelled` and `failed` add a status line under the content. |
| `timeZone` | `string` | `the browser zone` | IANA zone for the shown time. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Text with two files

The user text stays in its bubble; sent file cards follow below it.

Usage fragment · Supply the application values shown below.

```tsx
<Message from="user" attachments={message.attachments} onOpenAttachment={setPreviewItem}><p>Summarise the report and notes.</p></Message>
```

### File-only turn

A file-only user turn shows cards and floating time without an empty bubble.

Usage fragment · Supply the application values shown below.

```tsx
<Message from="user" sentAt={message.sentAt} attachments={message.attachments}>{null}</Message>
```

### Copy a reply

A reply without its visible identity reveals time, copy and retry together beneath the text.

Usage fragment · Supply the application values shown below.

```tsx
<Message from="assistant" identity="hidden" author="Rev" sentAt={reply.sentAt} copyText={reply.text} actions={<Button variant="ghost" size="icon-sm" aria-label="Retry" onPress={retry}><RotateCcw /></Button>}><p>{reply.text}</p></Message>
```

### User message being edited

An edit action under the user's own message swaps the bubble for a prefilled composer; Cancel restores it and Save and resend replaces the message.

Usage fragment · Supply the application values shown below.

```tsx
<Message from="user" actions={<MessageEditButton onPress={startEditing} />} editor={editing ? <EditorComposer aria-label="Edit message" value={draft} onChange={({ json }) => setDraft(json)} onSubmit={resend} sendAction={{ onPress: resend, label: "Save and resend" }} footer={{ left: <Button variant="ghost" size="sm" onPress={cancel}>Cancel</Button> }} /> : undefined}><p>{message.text}</p></Message>
```

### Image thumbnail

A preview URL turns an image attachment into a rounded thumbnail.

Usage fragment · Supply the application values shown below.

```tsx
<Message from="user" attachments={[{ id: "image", name: "sketch.svg", type: "image/svg+xml", size: 2048, previewUrl: file.previewUrl }]}><p>What is in this sketch?</p></Message>
```

### Continued and stopped

A continuation keeps its column while a cancelled reply explains the saved partial text.

Usage fragment · Supply the application values shown below.

```tsx
<Message from="assistant" continued status="cancelled" sentAt={reply.sentAt}><p>{reply.partialText}</p></Message>
```

### Grouped answer and model switch

Copy answer joins the three messages in reading order; hover, focus, or tap a message for its own Copy and model. A model notice closes the first group before the next mark.

Usage fragment · Supply the application values shown below.

```tsx
<MessageGroup copyTexts={group.map(message => message.copyText)} model="DeepSeek Flash"><Message from="assistant" author="Rev" meta="floating" hideTimeRow copyText={message.copyText} model="DeepSeek Flash">{message.body}</Message></MessageGroup>
```

### Inherited inline identity and raised question

The compact mark and From Slack remain visible in a panel, including on continued messages. On touch, tap a message to toggle its actions.

Usage fragment · Supply the application values shown below.

```tsx
<Message from="assistant" identity="inline" origin="From Slack" meta="floating" copyText={message.copyText}>The scope changed.</Message>
```

### Model switch inside one answer

A model notice splits one uninterrupted answer into two copyable groups with their own model labels.

Usage fragment · Supply the application values shown below.

```tsx
<MessageGroup model="DeepSeek Flash">{firstPart}</MessageGroup><MessageGroup modelNotice="Now answering with Claude Sonnet 5" model="Claude Sonnet 5">{nextPart}</MessageGroup>
```

### User and assistant in both themes

Hover, focus, or tap either message to reveal its floating time and actions.

Usage fragment · Supply the application values shown below.

```tsx
<Message from="user" sentAt={sentAt} actions={<MessageEditButton onPress={edit} />}>Can you find the latest proposal?</Message><Message from="assistant" sentAt={sentAt} copyText={reply.text} model="Claude Sonnet 5">{reply.text}</Message>
```

## Tokens

- `--muted` — Role: quiet inset fill tier, visible on raised cards. Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--duration-fast` — Hover, press, small fades. (120ms)
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--warning` — Role: warning feedback tier. warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--radius-card` — Cards and panels. (0.5rem)
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)

## Related

- [Conversation](https://kit.revido.co/components/conversation.md)
- [AttachmentCard](https://kit.revido.co/components/attachment-card.md)
- [Prose](https://kit.revido.co/components/prose.md)
- [TypingIndicator](https://kit.revido.co/components/typing-indicator.md)
- [WorkSteps](https://kit.revido.co/components/work-steps.md)
- [Avatar](https://kit.revido.co/components/avatar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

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
      "description": "Who wrote it. `user`: a raised right-aligned card. `assistant`: full width on the left."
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
        "hidden",
        "inline"
      ],
      "description": "Show the assistant mark and visible author, or start its body flush left. Ignored for user messages.",
      "default": "shown"
    },
    "meta": {
      "type": "string",
      "enum": [
        "shown",
        "floating"
      ],
      "description": "Kept for compatibility. Time and actions float for both values.",
      "default": "shown"
    },
    "hideTimeRow": {
      "type": "boolean",
      "description": "Suppress the repeated time in a grouped turn. Copy and model remain available.",
      "default": false
    },
    "model": {
      "type": "string",
      "description": "Short display name of the model that wrote this message; keep the full name in the supplied action if needed."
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
      "description": "Quiet actions in the floating toolbar, for example retry under an assistant reply or `MessageEditButton` under a user message. Revealed on hover, keyboard focus, or touch tap."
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

- `message/conversation/with-an-outline` — The lines stay at the top end of the conversation and reveal the user's questions on hover. Lines use the `border-graphic` token (3:1 on the page surface) so they stay visible at rest; the current line is wider and brand-coloured.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `now` — Date is a runtime object, not a JSON object.
- `copyText` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenAttachment` — Event handlers are not settable props; use component events/actions with an app binding.
- `moreAttachmentsLabel` — Function/render prop requires application code; it is not a literal or binding.
- `attachmentTypeLabel` — Function/render prop requires application code; it is not a literal or binding.

# Message

> One turn of a conversation, with a full-width assistant reply or a quiet user bubble.

- Status: **beta**
- Category: Data display
- Import: `import { Message, MessageMark, MessageCopyButton } from "@revido-llc/kit";`
- Live docs: /design/components/message

One turn in a conversation. Use for assistant replies and quiet user bubbles;
use TypingIndicator before the assistant has begun a reply.

## When to use

- Show a user turn or assistant reply in a conversation transcript.
- Keep an assistant's status, origin, time and actions attached to its reply.

## When not to use

- Before the first words of a reply, use TypingIndicator.
- For a standalone notice outside a conversation, use Callout.

## Keyboard

- Tab — focus supplied actions.
- Enter or Space — activate a focused action.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The message content: text, tables, cards, work steps. Blocks stack with a small gap. |
| `from` (required) | `"user" \| "assistant"` |  | Who wrote it. `user`: a quiet right-aligned bubble. `assistant`: full width on the left with a mark and a name. |
| `actions` | `ReactNode` |  | Quiet actions under an assistant message, for example copy or retry buttons. Revealed on hover or keyboard focus, always visible on touch screens. Ignored for a user message. |
| `author` | `string` | `"Assistant" for assistant, "You" for user` | Name shown above an assistant message and read to screen readers for a user message. Pass a translation for non-English UIs. |
| `avatar` | `ReactNode` | `` `<MessageMark />`. `null` removes the column. Ignored for a user message. `` | Mark in the leading column of an assistant message, for example `<Avatar />`. |
| `cancelledLabel` | `string` | `"This response was cancelled. Any visible text is a saved partial response."` | Status line of a cancelled message. Pass a translation for non-English UIs. |
| `continued` | `boolean` | `false` | Follows another message from the same author: the mark is hidden but keeps its column, and the name is only read by screen readers. |
| `copyText` | `string \| (() => string)` |  | Text for a built-in copy action, evaluated on press when passed as a function. Shown before `actions` for an assistant message; ignored for user and streaming messages. |
| `failedLabel` | `string` | `"This response did not finish. Review what was saved before retrying."` | Status line of a failed message. Pass a translation for non-English UIs. |
| `now` | `Date` | `new Date()` | The current time, for deciding "today" and for tests. |
| `origin` | `ReactNode` |  | Where the message came from when it was not written here, for example "From Slack". |
| `sentAt` | `string` |  | ISO time the message was sent. No time is shown when it is missing or not a valid date. |
| `status` | `MessageStatus` | `"complete"` | `streaming` marks the message busy; `cancelled` and `failed` add a status line under the content. |
| `timeZone` | `string` | `the browser zone` | IANA zone for the shown time. |
| `className` | `string` |  |  |

## Examples

### Assistant and user

The user speaks in a right-aligned bubble; the assistant reads across the available width.

```tsx
<Message from="user"><p>Find the open invoices.</p></Message>
<Message from="assistant"><p>I found three open invoices.</p></Message>
```

### Continued replies

A follow-up keeps the leading column but hides the repeated mark and name visually.

```tsx
<Message from="assistant"><p>Here is the summary.</p></Message>
<Message from="assistant" continued><p>The oldest item is due tomorrow.</p></Message>
```

### States

Streaming marks the reply busy; cancelled and failed replies explain what happened.

```tsx
<Message from="assistant" status="streaming"><p>Checking the records…</p></Message>
<Message from="assistant" status="cancelled"><p>Two records were found.</p></Message>
<Message from="assistant" status="failed"><p>The search started.</p></Message>
```

### Copy a reply

The built-in copy action uses the exact text supplied by the application and appears before other actions.

```tsx
<Message from="assistant" copyText={replyMarkdown} actions={<Button variant="ghost" size="icon-sm" aria-label="Retry" onPress={retry}><RotateCcw /></Button>}><Prose density="compact">{reply}</Prose></Message>
```

### From another surface

The origin stays with the message when a conversation continues across surfaces.

```tsx
<Message from="assistant" origin="From Slack"><p>The request was shared here.</p></Message>
```

## Tokens

- `--muted` — Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--secondary` — Secondary (neutral) control fill. Dark: one step above popovers, so it still shows in dialogs, sheets and menus. (oklch(0.95 0.0029 75) / dark oklch(0.31 0.007 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--warning` — warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--radius-card` — Cards and panels. (0.5rem)
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)

## Related

- [Conversation](/design/components/conversation.md)
- [Prose](/design/components/prose.md)
- [TypingIndicator](/design/components/typing-indicator.md)
- [WorkSteps](/design/components/work-steps.md)
- [Avatar](/design/components/avatar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `children`, `avatar`, `origin`, `actions`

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
      "description": "Who wrote it. `user`: a quiet right-aligned bubble. `assistant`: full width on the left with a mark and a name."
    },
    "children": {
      "x-kit": "node",
      "description": "The message content: text, tables, cards, work steps. Blocks stack with a small gap."
    },
    "author": {
      "type": "string",
      "description": "Name shown above an assistant message and read to screen readers for a user message. Pass a translation for non-English UIs.",
      "default": "Assistant"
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
      "description": "Follows another message from the same author: the mark is hidden but keeps its column, and the name is only read by screen readers.",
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
      "description": "Quiet actions under an assistant message, for example copy or retry buttons. Revealed on hover or keyboard focus, always visible on touch screens. Ignored for a user message."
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

## Candidates

- `message/conversation/with-an-outline` — The lines stay at the top right of the conversation and reveal the user's questions on hover.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `now` — Date is a runtime object, not a JSON object.
- `copyText` — Function/render prop requires application code; it is not a literal or binding.

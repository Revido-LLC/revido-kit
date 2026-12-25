# EmailThread

> An email conversation: the subject as a heading, its emails with a hairline between them, and a long run of older
ones folded into one quiet line.

- Status: **beta**
- Category: Data display
- Import: `import { EmailThread } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/email-thread

An email conversation: the subject as a heading, its emails with a hairline between them, and a long run of older
ones folded into one quiet line. With an expansion prop the thread itself closes to one row, for a list of threads.
Put EmailMessage elements in it. For chat, WhatsApp and SMS use ChatThread; both can alternate in one timeline.

## When to use

- Use EmailThread in EmailMessage.

## When not to use

- Use EmailMessage for the full pattern.

## Keyboard

- Tab reaches the sender or subject, the recipients, the actions, links and files
- Enter or Space on the sender or subject opens or closes the email or thread
- Enter or Space on the recipients shows the details

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `avatarSrc` | `string` |  | Picture of that sender. |
| `children` | `ReactNode` |  | EmailMessage elements, oldest first. The newest and unread ones start open. For a component of your own around EmailMessage, repeat `unread`, `status` and `highlighted` on it: the thread reads them there. |
| `count` | `number` | `the emails given, without drafts` | Number of emails. |
| `dateTime` | `string` |  | ISO timestamp for `time`. |
| `defaultExpanded` | `boolean` | `true` | Open at first. |
| `isExpanded` | `boolean` |  | Controlled open state. Any expansion prop makes the whole thread collapse to one row; it needs a `subject`. |
| `meta` | `ReactNode` |  | Badge or status beside the subject. Changes are announced. |
| `onExpandedChange` | `((expanded: boolean) => void)` |  | The thread was opened or closed; load its emails here. |
| `sender` | `string` |  | Who wrote last, shown while the thread is collapsed. |
| `subject` | `string` |  | Subject, shown as the heading. |
| `time` | `string` |  | Last activity, formatted by the app. |
| `unread` | `boolean` | `false` | The collapsed thread has emails that are not read yet. |
| `visibleCount` | `number` | `3` | Emails that stay in view at the end; two or more before them fold. An unread, highlighted or draft email never folds. `Infinity` shows all. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### Thread

The newest and unread emails are open, the others are one row each, and older ones fold into one line.

Usage fragment · Supply the application values shown below.

```tsx
<EmailThread subject="Delivery is late" time="Today, 09:12">
  <EmailMessage sender="Anna Visser" senderLabel="Team" email="anna@example.com" time="Yesterday" text="The new delivery is confirmed for Friday." />
  <EmailMessage unread sender="Mark de Boer" email="mark@example.com"
    to={[{ email: "support@example.com", isMe: true }]} cc={[{ email: "tom@example.com", name: "Tom" }]}
    time="Today, 09:12" text="Friday works, but only before noon." />
</EmailThread>
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--background-brand` — Light, opaque brand tint, for a panel or a selected row that covers other content. (color-mix(in srgb, oklch(0.548 0.205 269.41) 7%, oklch(1 0 75)) / dark color-mix(in srgb, oklch(0.548 0.205 269.41) 18%, oklch(0.165 0.005 75)))
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))

## Related

- [ChatBubble](https://kit.revido.co/components/chat-bubble.md)
- [ChatThread](https://kit.revido.co/components/chat-thread.md)
- [MessagePreview](https://kit.revido.co/components/message-preview.md)
- [AttachmentList](https://kit.revido.co/components/attachment-list.md)
- [DescriptionList](https://kit.revido.co/components/description-list.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `meta`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "subject": {
      "type": "string",
      "description": "Subject, shown as the heading."
    },
    "meta": {
      "x-kit": "node",
      "description": "Badge or status beside the subject. Changes are announced."
    },
    "count": {
      "type": "number",
      "description": "Number of emails."
    },
    "sender": {
      "type": "string",
      "description": "Who wrote last, shown while the thread is collapsed."
    },
    "avatarSrc": {
      "type": "string",
      "description": "Picture of that sender."
    },
    "time": {
      "type": "string",
      "description": "Last activity, formatted by the app."
    },
    "dateTime": {
      "type": "string",
      "description": "ISO timestamp for `time`."
    },
    "unread": {
      "type": "boolean",
      "description": "The collapsed thread has emails that are not read yet.",
      "default": false
    },
    "children": {
      "x-kit": "node",
      "description": "EmailMessage elements, oldest first. The newest and unread ones start open. For a component of your own around\nEmailMessage, repeat `unread`, `status` and `highlighted` on it: the thread reads them there."
    },
    "visibleCount": {
      "type": "number",
      "description": "Emails that stay in view at the end; two or more before them fold. An unread, highlighted or draft email never folds. `Infinity` shows all.",
      "default": 3
    },
    "isExpanded": {
      "type": "boolean",
      "description": "Controlled open state. Any expansion prop makes the whole thread collapse to one row; it needs a `subject`."
    },
    "defaultExpanded": {
      "type": "boolean",
      "description": "Open at first.",
      "default": true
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
    "name": "onExpandedChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `email-thread/thread` — The newest and unread emails are open, the others are one row each, and older ones fold into one line.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.

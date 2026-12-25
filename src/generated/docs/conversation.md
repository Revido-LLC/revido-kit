# Conversation

> A scrolling live log that keeps the newest message in view while the reader is at the bottom.

- Status: **beta**
- Category: Data display
- Import: `import { Conversation, ConversationOutline, ConversationOutlineMenu, ConversationOutlineButton } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/conversation

Scrolling live log for one conversation. Use for a thread whose newest message
arrives at the end; use ConversationEmpty before the first message exists.

## When to use

- Show the messages of one conversation in order, newest last.
- Keep streamed replies visible without moving a reader who has scrolled up.

## When not to use

- Use ConversationEmpty before a thread has messages.
- Use Timeline for dated activity that is not a conversation.

## Keyboard

- Tab — focus the log, then scroll with the arrow keys
- Tab — focus outline lines; Enter / Space — jump to a user message; Escape — close the outline list
- Enter / Space — jump to latest when the button has focus

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Messages and their companions (typing indicator, work steps, empty state), newest last. |
| `aria-label` | `string` | `"Conversation"` | Accessible name of the message log. Pass a translation for non-English UIs. |
| `density` | `"default" \| "compact"` | `"default"` | Space between messages: `default` for a page, `compact` for a side panel. |
| `footer` | `ReactNode` |  | Composer or other fixed conversation control, aligned to the message column. |
| `isBusy` | `boolean` | `false` | A reply is being produced. Sets `aria-busy` on the log so a screen reader announces the reply once, when it settles. |
| `jumpToLatestLabel` | `string` | `"Jump to latest"` | Text of the button that returns to the newest message, shown only while the reader has scrolled up. Pass a translation for non-English UIs. |
| `logRef` | `Ref<HTMLDivElement>` |  | Ref to the scrolling log element, for apps that restore a saved scroll position or load earlier messages. |
| `onLogScroll` | `((event: UIEvent<HTMLDivElement, UIEvent>) => void)` |  | Called on every scroll of the log, after the Kit has updated its own state. For apps that save a reading position. |
| `outline` | `readonly ConversationOutlineItem[]` |  | Your messages, oldest first, for the outline in the top-right corner. Shown when there are at least two. |
| `scrollClassName` | `string` |  | Extra classes for the scrolling log element, for example padding or a background. |
| `stickToBottom` | `boolean` | `true` | Keep the newest content in view while the reader is at the bottom. Never moves a reader who has scrolled up. |
| `width` | `"readable" \| "full"` | `"readable"` | `readable` centres messages and footer in the 36rem conversation column; `full` uses the whole width (side panels). |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Assistant reply with a table

A full reply: finished work steps, prose, a table with linked records, and quiet actions.

Usage fragment · Supply the application values shown below.

```tsx
<Conversation>
  <Message from="user" sentAt={sentAt}>Prepare a cited owner brief.</Message>
  <Message from="assistant" author="Rev" sentAt={repliedAt} actions={<Button variant="ghost" size="icon-sm" aria-label="Copy"><Copy aria-hidden /></Button>}>
    <WorkSteps state="finished" durationMs={224000} steps={steps} />
    <Prose density="compact"><p>One of ten projects reports a health status.</p></Prose>
    <DataTable aria-label="Delivery risk and next owner" data={rows} columns={columns} />
  </Message>
</Conversation>
```

### While a reply is running

The log is busy; the running work steps report what the assistant is doing.

Usage fragment · Supply the application values shown below.

```tsx
<Conversation isBusy>
  <Message from="user">Which deals need me this week?</Message>
  <Message from="assistant" author="Rev" status="streaming">
    <WorkSteps state="running" startedAt={startedAt} steps={steps} />
  </Message>
</Conversation>
```

### With an outline

The lines stay at the top end of the conversation and reveal the user's questions on hover. Lines use the `border-graphic` token (3:1 on the page surface) so they stay visible at rest; the current line is wider and brand-coloured.

Usage fragment · Supply the application values shown below.

```tsx
<Conversation outline={[{ targetId: "scope", label: "What changed?" }, { targetId: "next", label: "What next?" }]}>
  <Message id="scope" from="user">What changed?</Message>
  <Message from="assistant">The review moved to Friday.</Message>
  <Message id="next" from="user">What next?</Message>
</Conversation>
```

### Side panel

Full-width messages and compact spacing inside a narrow panel.

Usage fragment · Supply the application values shown below.

```tsx
<Conversation width="full" density="compact">
  <Message from="user">Any blockers?</Message>
  <Message from="assistant" author="Rev" avatar={null}>Waiting on one document from the client.</Message>
</Conversation>
```

### Scrolled up

Scroll the log upward to reveal the jump button, then return to the latest message.

Usage fragment · Supply the application values shown below.

```tsx
<div className="flex h-(--size-step-64) flex-col"><Conversation>{messages.map((message) => <Message key={message.id} from={message.from}>{message.text}</Message>)}</Conversation></div>
```

## Tokens

- `--conversation-width` — Readable conversation column, shared by messages and composer. (36rem)
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)
- `--border-graphic` — Lines that carry meaning on their own, with no text beside them (outline ticks, markers): 3:1 on the page and canvas surfaces (WCAG 1.4.11). Decorative hairlines use border. (oklch(0.6 0.0077 75) / dark oklch(0.5 0.008 75))
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))

## Related

- [Message](https://kit.revido.co/components/message.md)
- [TypingIndicator](https://kit.revido.co/components/typing-indicator.md)
- [WorkSteps](https://kit.revido.co/components/work-steps.md)
- [ConversationEmpty](https://kit.revido.co/components/conversation-empty.md)
- [Prose](https://kit.revido.co/components/prose.md)
- [InlineRichText](https://kit.revido.co/components/inline-rich-text.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`, `footer`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node",
      "description": "Messages and their companions (typing indicator, work steps, empty state), newest last."
    },
    "isBusy": {
      "type": "boolean",
      "description": "A reply is being produced. Sets `aria-busy` on the log so a screen reader announces the reply once, when it settles.",
      "default": false
    },
    "width": {
      "type": "string",
      "enum": [
        "readable",
        "full"
      ],
      "description": "`readable` centres messages and footer in the 36rem conversation column; `full` uses the whole width (side panels).",
      "default": "readable"
    },
    "density": {
      "type": "string",
      "enum": [
        "default",
        "compact"
      ],
      "description": "Space between messages: `default` for a page, `compact` for a side panel.",
      "default": "default"
    },
    "stickToBottom": {
      "type": "boolean",
      "description": "Keep the newest content in view while the reader is at the bottom. Never moves a reader who has scrolled up.",
      "default": true
    },
    "jumpToLatestLabel": {
      "type": "string",
      "description": "Text of the button that returns to the newest message, shown only while the reader has scrolled up. Pass a translation for non-English UIs.",
      "default": "Jump to latest"
    },
    "scrollClassName": {
      "type": "string",
      "description": "Extra classes for the scrolling log element, for example padding or a background."
    },
    "logRef": {
      "x-kit-unsupported": "React refs point to mounted objects; wire them in the app.",
      "description": "Ref to the scrolling log element, for apps that restore a saved scroll position or load earlier messages."
    },
    "outline": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "targetId": {
            "type": "string",
            "description": "DOM id of the element to scroll to, for example the user's message article."
          },
          "label": {
            "type": "string",
            "description": "One-line message text. Long text is truncated with an ellipsis by CSS."
          }
        },
        "required": [
          "targetId",
          "label"
        ],
        "additionalProperties": false
      },
      "description": "Your messages, oldest first, for the outline in the top-right corner. Shown when there are at least two."
    },
    "footer": {
      "x-kit": "node",
      "description": "Composer or other fixed conversation control, aligned to the message column."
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
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "children"
  ]
}
```

### Events

```json
[
  {
    "name": "onLogScroll",
    "payload": {
      "x-kit-unsupported": "UIEvent<HTMLDivElement, UIEvent> contains browser objects; bind the event in the app."
    }
  }
]
```

## Candidates

- `conversation/with-an-outline` — The lines stay at the top end of the conversation and reveal the user's questions on hover. Lines use the `border-graphic` token (3:1 on the page surface) so they stay visible at rest; the current line is wider and brand-coloured.
- `conversation/side-panel` — Full-width messages and compact spacing inside a narrow panel.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `logRef` — React refs point to mounted objects; wire them in the app.
- `onLogScroll.payload` — UIEvent<HTMLDivElement, UIEvent> contains browser objects; bind the event in the app.
- `onLogScroll` — Event handlers are not settable props; use component events/actions with an app binding.

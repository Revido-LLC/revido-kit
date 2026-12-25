# ConversationOutline

> Compact navigation for the user turns in a conversation.

- Status: **beta**
- Category: Data display
- Import: `import { ConversationOutline } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/conversation-outline

Compact navigation for the user turns in a conversation. Use beside a long
scrolling log; omit it when there are fewer than two user messages.

## When to use

- Use ConversationOutline in Conversation.

## When not to use

- Use Conversation for the full pattern.

## Keyboard

- Tab — focus the log, then scroll with the arrow keys
- Tab — focus outline lines; Enter / Space — jump to a user message; Escape — close the outline list
- Enter / Space — jump to latest when the button has focus

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `readonly ConversationOutlineItem[]` |  | User messages, oldest first. At least two are needed to show the outline. |
| `scrollContainer` (required) | `RefObject<HTMLElement \| null>` |  | The scrolling element containing the targets. Conversation passes its log. |
| `aria-label` | `string` | `"Your messages"` | Accessible name. Pass a translation for non-English UIs. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Conversation](https://kit.revido.co/components/conversation.md) for the complete composition.

## Examples

### ConversationOutline part

Shows ConversationOutline in the Conversation pattern. Use it when composing that part of Conversation.

Usage fragment · Supply the application values shown below.

```tsx
<ConversationOutline items={questions} scrollContainer={scrollRef} />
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

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "items": {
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
      "description": "User messages, oldest first. At least two are needed to show the outline."
    },
    "scrollContainer": {
      "x-kit-unsupported": "React refs point to mounted objects; wire them in the app.",
      "description": "The scrolling element containing the targets. Conversation passes its log."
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
    "items",
    "scrollContainer"
  ]
}
```

## Candidates

- `conversation-outline/assistant-reply-with-a-table` — A full reply: finished work steps, prose, a table with linked records, and quiet actions. (documented: Prop sentAt is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `scrollContainer` — React refs point to mounted objects; wire them in the app.

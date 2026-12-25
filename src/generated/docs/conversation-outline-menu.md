# ConversationOutlineMenu

> Your questions as a submenu inside the page's single overflow Menu.

- Status: **beta**
- Category: Data display
- Import: `import { ConversationOutlineMenu } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/conversation-outline-menu

Your questions as a submenu inside the page's single overflow Menu. Use it
through PageHeader's `overflowMenuLeading` even when the gutter lines show;
omit it when the transcript has fewer than two user questions.

## When to use

- Use ConversationOutlineMenu in Conversation.

## When not to use

- Use Conversation for the full pattern.

## Keyboard

- Tab — focus the log, then scroll with the arrow keys
- Tab — focus outline lines; Enter / Space — jump to a user message; Escape — close the outline list
- Enter / Space — jump to latest when the button has focus

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `readonly ConversationOutlineItem[]` |  | The same questions passed to Conversation's outline. |
| `scrollContainer` (required) | `RefObject<HTMLElement \| null>` |  | Scrolling log containing the question targets. |
| `label` | `string` | `"Your questions"` | Accessible control name. |

See [Conversation](https://kit.revido.co/components/conversation.md) for the complete composition.

## Examples

### Your questions last in the single menu

Shows ConversationOutlineMenu in the Conversation pattern. Use it when composing that part of Conversation.

Usage fragment · Supply the application values shown below.

```tsx
<PageHeader title="Portal access overview" overflowMenuLeading={<ConversationOutlineMenu items={questions} scrollContainer={logRef} />} secondaryActions={[{ label: "Sources" }]} overflowActions={[{ label: "Export" }]} />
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
      "description": "The same questions passed to Conversation's outline."
    },
    "scrollContainer": {
      "x-kit-unsupported": "React refs point to mounted objects; wire them in the app.",
      "description": "Scrolling log containing the question targets."
    },
    "label": {
      "type": "string",
      "description": "Accessible control name.",
      "default": "Your questions"
    }
  },
  "additionalProperties": false,
  "required": [
    "items",
    "scrollContainer"
  ]
}
```

## Candidates

- `conversation-outline-menu/assistant-reply-with-a-table` — A full reply: finished work steps, prose, a table with linked records, and quiet actions. (documented: Prop sentAt is not a literal or binding.)

## Unsupported props

- `scrollContainer` — React refs point to mounted objects; wire them in the app.

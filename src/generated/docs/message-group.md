# MessageGroup

> One assistant answer group with a whole-turn Copy action and model label.

- Status: **beta**
- Category: Data display
- Import: `import { MessageGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/message-group

One assistant answer group with a whole-turn Copy action and model label.
Use it around consecutive Rev messages from one model; start a new group
after a user turn or model notice. Do not wrap a user message in it.

## When to use

- Use MessageGroup in Message.

## When not to use

- Use Message for the full pattern.

## Keyboard

- Tab — focus sent files and reveal the floating actions.
- Enter or Space — activate a focused action.
- Enter in an inline editor — submit it, when the editor sends on Enter.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content rendered inside the message group; provide it when composing its body or slots. |
| `copyLabel` | `string` | `"Copy answer"` | Use "Copy" for a single-message group. |
| `copyText` | `string \| (() => string)` |  | Markdown for the whole group, in reading order; record labels are resolved by the application. |
| `copyTexts` | `readonly (string \| (() => string))[]` |  | Text of each message in reading order, already resolved to the application's record labels. Cards and work steps can be omitted. |
| `identity` | `"shown" \| "hidden" \| "inline"` | `"shown"` | Kept for compatibility with existing group layouts. |
| `model` | `string` |  | Short model name for this group. Each child Message keeps its own model in its actions. |
| `modelNotice` | `ReactNode` |  | Notice before this group, only when the model changed from the preceding assistant message. |
| `now` | `Date` | `new Date()` | Current time for deterministic relative display. |
| `sentAt` | `string` |  | Time of the completed group, normally its final message. |
| `timeZone` | `string` |  | IANA time zone for the displayed time. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Message](https://kit.revido.co/components/message.md) for the complete composition.

## Examples

### Grouped answer and model switch

Shows MessageGroup in the Message pattern. Use it when composing that part of Message.

Usage fragment · Supply the application values shown below.

```tsx
<MessageGroup copyTexts={group.map(message => message.copyText)} model="DeepSeek Flash"><Message from="assistant" author="Rev" meta="floating" hideTimeRow copyText={message.copyText} model="DeepSeek Flash">{message.body}</Message></MessageGroup>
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

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`, `modelNotice`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the message group; provide it when composing its body or slots."
    },
    "copyText": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "$ref": "#/definitions/shared1"
        }
      ],
      "description": "Markdown for the whole group, in reading order; record labels are resolved by the application."
    },
    "copyTexts": {
      "type": "array",
      "items": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "$ref": "#/definitions/shared1"
          }
        ]
      },
      "description": "Text of each message in reading order, already resolved to the application's record labels. Cards and work steps can be omitted."
    },
    "copyLabel": {
      "type": "string",
      "description": "Use \"Copy\" for a single-message group.",
      "default": "Copy answer"
    },
    "model": {
      "type": "string",
      "description": "Short model name for this group. Each child Message keeps its own model in its actions."
    },
    "modelNotice": {
      "x-kit": "node",
      "description": "Notice before this group, only when the model changed from the preceding assistant message."
    },
    "sentAt": {
      "type": "string",
      "description": "Time of the completed group, normally its final message."
    },
    "now": {
      "x-kit-unsupported": "Date is a runtime object, not a JSON object.",
      "description": "Current time for deterministic relative display."
    },
    "timeZone": {
      "type": "string",
      "description": "IANA time zone for the displayed time."
    },
    "identity": {
      "type": "string",
      "enum": [
        "shown",
        "hidden",
        "inline"
      ],
      "description": "Kept for compatibility with existing group layouts.",
      "default": "shown"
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
    "children"
  ],
  "definitions": {
    "shared1": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
    }
  }
}
```

## Candidates

- `message-group/text-with-two-files` — The user text stays in its bubble; sent file cards follow below it. (documented: Prop attachments is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `copyText` — Function/render prop requires application code; it is not a literal or binding.
- `copyTexts[]` — Function/render prop requires application code; it is not a literal or binding.
- `now` — Date is a runtime object, not a JSON object.

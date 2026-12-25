# MessageCopyButton

> A quiet copy action for an assistant message's actions row.

- Status: **beta**
- Category: Data display
- Import: `import { MessageCopyButton } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/message-copy-button

A quiet copy action for an assistant message's actions row. Use it when the
application can supply the exact text to copy; do not use it for an unfinished reply.

## When to use

- Use MessageCopyButton in Message.

## When not to use

- Use Message for the full pattern.

## Keyboard

- Tab — focus sent files and reveal the floating actions.
- Enter or Space — activate a focused action.
- Enter in an inline editor — submit it, when the editor sends on Enter.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `text` (required) | `string \| (() => string)` |  | The text to copy, or a function returning it (called on press, so an expensive conversion such as Markdown export only runs when used). |
| `copiedLabel` | `string` | `"Copied"` | Shown for 2 seconds after a successful copy. Pass a translation for non-English UIs. |
| `failedLabel` | `string` | `"Couldn't copy"` | Shown for 2 seconds when the clipboard is unavailable or refuses. Pass a translation for non-English UIs. |
| `label` | `string` | `"Copy"` | Accessible name and tooltip at rest. Pass a translation for non-English UIs. |
| `onCopy` | `((result: "copied" \| "failed") => void)` |  | Called after each attempt, with the outcome. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Message](https://kit.revido.co/components/message.md) for the complete composition.

## Examples

### MessageCopyButton part

Shows MessageCopyButton in the Message pattern. Use it when composing that part of Message.

Usage fragment · Supply the application values shown below.

```tsx
<MessageCopyButton text="The assistant answer" />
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

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "text": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
        }
      ],
      "description": "The text to copy, or a function returning it (called on press, so an expensive conversion such as Markdown export only runs when used)."
    },
    "label": {
      "type": "string",
      "description": "Accessible name and tooltip at rest. Pass a translation for non-English UIs.",
      "default": "Copy"
    },
    "copiedLabel": {
      "type": "string",
      "description": "Shown for 2 seconds after a successful copy. Pass a translation for non-English UIs.",
      "default": "Copied"
    },
    "failedLabel": {
      "type": "string",
      "description": "Shown for 2 seconds when the clipboard is unavailable or refuses. Pass a translation for non-English UIs.",
      "default": "Couldn't copy"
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
    "name": "onCopy",
    "payload": {
      "type": "string",
      "enum": [
        "copied",
        "failed"
      ]
    }
  }
]
```

## Candidates

- `message-copy-button/text-with-two-files` — The user text stays in its bubble; sent file cards follow below it. (documented: Prop attachments is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `text` — Function/render prop requires application code; it is not a literal or binding.
- `onCopy` — Event handlers are not settable props; use component events/actions with an app binding.

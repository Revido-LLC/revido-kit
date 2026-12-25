# TypingIndicator

> An assistant mark and three quiet dots before the first words of a reply.

- Status: **beta**
- Category: Feedback
- Import: `import { TypingIndicator } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/typing-indicator

The quiet wait before an assistant's first words. Use while awaiting a reply;
use WorkSteps once the assistant reports what it is doing.

## When to use

- Show that the assistant is preparing a reply before any message text appears.

## When not to use

- Once the assistant reports what it is doing, use WorkSteps.
- For page loading, use Skeleton.

## Keyboard

- The typing indicator adds no focus stop or keyboard action; its status is announced politely.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `avatar` | `ReactNode` | `` `<MessageMark />`. `null` omits it. `` | Leading mark; lines up with `Message`'s avatar column. |
| `busy` | `boolean` | `false` | Use the busy brand mark until first words arrive. |
| `label` | `string` | `"Assistant is responding"` | Status text read by screen readers. Pass a translation for non-English UIs. |
| `variant` | `"default" \| "inline"` | `"default"` | Show the status as a compact, visible line within a thread. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Waiting for a reply

The default mark lines up with assistant messages in the transcript.

Usage fragment · Supply the application values shown below.

```tsx
<TypingIndicator />
```

### Without the mark

Omit the leading mark when the surrounding layout already identifies the assistant.

Usage fragment · Supply the application values shown below.

```tsx
<TypingIndicator avatar={null} />
```

### Custom label

Translate the status text for the UI locale.

Usage fragment · Supply the application values shown below.

```tsx
<TypingIndicator label="Assistent antwoordt" />
```

### Rev working and reduced motion

The brand ring breathes while Rev waits; the same ring is static when the visitor prefers reduced motion.

Usage fragment · Supply the application values shown below.

```tsx
<TypingIndicator busy label="Rev is responding" />
```

### Inline reply in a comment

A compact status keeps Rev's mark, dots and visible words together at phone widths. Motion preferences still the mark and dots.

Usage fragment · Supply the application values shown below.

```tsx
<TypingIndicator variant="inline" busy label="Rev is replying…" />
```

## Tokens

- `--muted` — Role: quiet inset fill tier, visible on raised cards. Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--duration-ambient` — Quiet, repeating brand activity when motion is permitted. (1.6s)
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)

## Related

- [Message](https://kit.revido.co/components/message.md)
- [WorkSteps](https://kit.revido.co/components/work-steps.md)
- [Spinner](https://kit.revido.co/components/spinner.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `avatar`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string",
      "description": "Status text read by screen readers. Pass a translation for non-English UIs.",
      "default": "Assistant is responding"
    },
    "avatar": {
      "x-kit": "node",
      "description": "Leading mark; lines up with `Message`'s avatar column."
    },
    "busy": {
      "type": "boolean",
      "description": "Use the busy brand mark until first words arrive.",
      "default": false
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "inline"
      ],
      "description": "Show the status as a compact, visible line within a thread.",
      "default": "default"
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
  "x-kit-aria": true
}
```

## Candidates

- `typing-indicator/waiting-for-a-reply` — The default mark lines up with assistant messages in the transcript.
- `typing-indicator/without-the-mark` — Omit the leading mark when the surrounding layout already identifies the assistant.
- `typing-indicator/custom-label` — Translate the status text for the UI locale.
- `typing-indicator/rev-working-and-reduced-motion` — The brand ring breathes while Rev waits; the same ring is static when the visitor prefers reduced motion.
- `typing-indicator/inline-reply-in-a-comment` — A compact status keeps Rev's mark, dots and visible words together at phone widths. Motion preferences still the mark and dots.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

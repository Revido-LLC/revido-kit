# MessagePreview

> A prepared message with editable prose and always-visible supporting content.

- Status: **beta**
- Category: Data display
- Import: `import { MessagePreview } from "@revido-llc/kit";`
- Live docs: /design/components/message-preview

Prepared message presentation. Consumers own provenance, pricing, drafts and every action.

## When to use

- Review a prepared reply before an explicit action

## When not to use

- Sent chat messages: use ChatBubble

## Keyboard

- Tab reaches the message and its separate actions
- Enter or Space opens the message

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `text` (required) | `string` |  |  |
| `actions` | `ReactNode` |  |  |
| `density` | `"compact" \| "comfortable"` | `"comfortable"` |  |
| `details` | `ReactNode` |  |  |
| `heading` | `ReactNode` |  |  |
| `isDisabled` | `boolean` |  |  |
| `notice` | `ReactNode` |  |  |
| `onOpen` | `(() => void)` |  |  |
| `openLabel` | `string` |  |  |
| `supporting` | `ReactNode` |  | Never clamped: prices, citations, or other content the person must see before acting. |
| `tone` | `"primary" \| "success" \| "neutral"` | `"primary"` |  |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |

## Examples

### Compact and comfortable

```tsx
<MessagePreview text="Prepared reply" supporting="Service: € 208.00" onOpen={open} openLabel="Edit reply" actions={<Button onPress={send}>Send</Button>} />
```

### Pending and failure

```tsx
<MessagePreview text="" heading={<span role="status">Writing…</span>} />
```

## Tokens

- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--success-subtle` — Soft success tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.15 150 / 10%) / dark oklch(0.65 0.15 150 / 18%))
- `--radius-dialog` — Dialogs and sheets. (0.625rem)

## Related

- ChatBubble (not in the Kit yet)
- [Notice](/design/components/notice.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `heading`, `supporting`, `details`, `actions`, `notice`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "heading": {
      "x-kit": "node"
    },
    "text": {
      "type": "string"
    },
    "supporting": {
      "x-kit": "node",
      "description": "Never clamped: prices, citations, or other content the person must see before acting."
    },
    "details": {
      "x-kit": "node"
    },
    "actions": {
      "x-kit": "node"
    },
    "notice": {
      "x-kit": "node"
    },
    "tone": {
      "type": "string",
      "enum": [
        "primary",
        "success",
        "neutral"
      ],
      "default": "primary"
    },
    "density": {
      "type": "string",
      "enum": [
        "compact",
        "comfortable"
      ],
      "default": "comfortable"
    },
    "openLabel": {
      "type": "string"
    },
    "isDisabled": {
      "type": "boolean"
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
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
    "name": "onOpen",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `message-preview/compact-and-comfortable` — Compact and comfortable (documented: Prop onOpen is not settable; use component events/actions.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.

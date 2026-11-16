# Notice

> Compact regional icon-and-text notice with an optional action for record rails.

- Status: **stable**
- Category: Feedback
- Import: `import { Notice } from "@revido-llc/kit";`
- Live docs: /design/components/notice

A quiet icon-and-text notice for a record rail or inline exception, with an
optional action. Text wraps at narrow widths instead of clipping.
Use Callout for supporting detail or disclosure, Toast for transient feedback.

## When to use

- Short persistent exceptions or context next to the affected record.

## When not to use

- Supporting paragraphs or disclosure — use Callout.
- Transient feedback — use Toast.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `action` | `{ label: string; onPress?: (() => void); href?: string; autoFocus?: boolean; variant?: "primary" \| "secondary" \| "outline" \| "ghost" \| "quiet" \| "danger" \| "…` |  |  |
| `actionLayout` | `"surface" \| "separate"` | `"surface"` | Separate the action from the status text (e.g. Undo, Retry); default keeps the whole notice clickable. |
| `showIcon` | `boolean` | `true` |  |
| `tone` | `NoticeTone` | `"neutral"` |  |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |

## Examples

### Tones

```tsx
<Notice tone="warning">Review discrepancy</Notice>
```

### Separate inline action

```tsx
<Notice actionLayout="separate" showIcon={false} action={{label:"Undo",onPress:cancel}}>Sending in 5 seconds</Notice>
```

### Review action

```tsx
<Notice tone="warning" action={{ label: "Review", onPress: openReview }}>Review discrepancy</Notice>
```

## Tokens

- `--warning` — warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--warning-subtle` — Soft warning tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.13 70 / 10%) / dark oklch(0.65 0.1408 70 / 18%))
- `--info` — info text, icons and solid fills (AA on surfaces). (oklch(0.52 0.1309 245) / dark oklch(0.79 0.1141 245))
- `--info-subtle` — Soft info tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.15 245 / 10%) / dark oklch(0.65 0.15 245 / 18%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [Callout](/design/components/callout.md)
- [InlineStatus](/design/components/inline-status.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "tone": {
      "type": "string",
      "enum": [
        "neutral",
        "primary",
        "info",
        "success",
        "warning",
        "danger"
      ],
      "default": "neutral"
    },
    "action": {
      "type": "object",
      "properties": {
        "label": {
          "type": "string"
        },
        "href": {
          "type": "string"
        },
        "autoFocus": {
          "type": "boolean"
        },
        "variant": {
          "anyOf": [
            {
              "type": "string",
              "enum": [
                "primary",
                "secondary",
                "outline",
                "ghost",
                "quiet",
                "danger",
                "link"
              ]
            },
            {
              "type": "null"
            }
          ]
        }
      },
      "required": [
        "label"
      ],
      "additionalProperties": false
    },
    "actionLayout": {
      "type": "string",
      "enum": [
        "surface",
        "separate"
      ],
      "description": "Separate the action from the status text (e.g. Undo, Retry); default keeps the whole notice clickable.",
      "default": "surface"
    },
    "showIcon": {
      "type": "boolean",
      "default": true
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
  "x-kit-aria": true
}
```

## Candidates

- `notice/tones` — Tones
- `notice/review-action` — Review action

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `action.onPress` — Event handlers are not settable props; use component events/actions with an app binding.

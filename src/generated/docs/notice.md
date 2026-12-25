# Notice

> Compact regional icon-and-text notice with an optional action for record rails.

- Status: **stable**
- Category: Feedback
- Import: `import { Notice } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/notice

A quiet icon-and-text notice for a record rail or inline exception, with an
optional action. Text wraps at narrow widths instead of clipping.
Use Callout for supporting detail or disclosure, Toast for transient feedback.

## When to use

- Short persistent exceptions or context next to the affected record.
- One page-level notice that asks for an action (emphasis="strong").

## When not to use

- Supporting paragraphs or disclosure — use Callout.
- Transient feedback — use Toast.

## Keyboard

- Tab reaches the optional action button or link; Enter or Space activates a button, and Enter follows a link.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `action` | `{ label: string; onPress?: (() => void); href?: string; autoFocus?: boolean; variant?: "primary" \| "secondary" \| "outline" \| "primary-outline" \| "ghost" \| "q…` |  | Action control displayed by notice; provide it when users can act on the shown state. |
| `actionLayout` | `"surface" \| "separate"` | `"surface"` | Separate the action from the status text (e.g. Undo, Retry); default keeps the whole notice clickable. |
| `emphasis` | `"quiet" \| "strong"` | `"quiet"` | `quiet` (default) is the small inline strip for record rails; `strong` is one page-level notice that asks for an action: a bordered card with a tone accent, a filled icon circle and a real action button (always separate, whatever `actionLayout` says). |
| `showIcon` | `boolean` | `true` | Controls whether the notice icon is shown or enabled; set it when that state applies. |
| `tone` | `NoticeTone` | `"neutral"` | Semantic colour treatment for the notice; choose it to convey status or action intent. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Tones

Compares the semantic tones of Notice. Use it for short persistent exceptions or context next to the affected record.

Usage fragment · Supply the application values shown below.

```tsx
<Notice tone="warning">Review discrepancy</Notice>
```

### Separate inline action

Shows separate inline action with Notice. Use it for short persistent exceptions or context next to the affected record.

Usage fragment · Supply the application values shown below.

```tsx
<Notice actionLayout="separate" showIcon={false} action={{label:"Undo",onPress:cancel}}>Sending in 5 seconds</Notice>
```

### Review action

Shows review action with Notice. Use it for short persistent exceptions or context next to the affected record.

Usage fragment · Supply the application values shown below.

```tsx
<Notice tone="warning" action={{ label: "Review", onPress: openReview }}>Review discrepancy</Notice>
```

### Strong, page-level

Shows strong page-level emphasis with Notice. Use it for one notice per page that asks the reader to act; the action is a separate button that drops below the sentence in a narrow container.

Usage fragment · Supply the application values shown below.

```tsx
<Notice emphasis="strong" tone="warning" action={{ label: "Go to Billing", href: "/billing" }}>Not linked to Xero: invoices from Xero cannot show this Client yet.</Notice>
```

## Tokens

- `--warning` — Role: warning feedback tier. warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--warning-subtle` — Soft warning tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.13 70 / 10%) / dark oklch(0.65 0.1408 70 / 18%))
- `--info` — Role: informational feedback tier. info text, icons and solid fills (AA on surfaces). (oklch(0.52 0.1309 245) / dark oklch(0.79 0.1141 245))
- `--info-subtle` — Soft info tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.15 245 / 10%) / dark oklch(0.65 0.15 245 / 18%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [Callout](https://kit.revido.co/components/callout.md)
- [InlineStatus](https://kit.revido.co/components/inline-status.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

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
      "description": "Semantic colour treatment for the notice; choose it to convey status or action intent.",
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
                "primary-outline",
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
      "additionalProperties": false,
      "description": "Action control displayed by notice; provide it when users can act on the shown state."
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
      "description": "Controls whether the notice icon is shown or enabled; set it when that state applies.",
      "default": true
    },
    "emphasis": {
      "type": "string",
      "enum": [
        "quiet",
        "strong"
      ],
      "description": "`quiet` (default) is the small inline strip for record rails; `strong` is one page-level notice that asks for an action: a bordered card with a tone accent, a filled icon circle and a real action button (always separate, whatever `actionLayout` says).",
      "default": "quiet"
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

- `notice/tones` — Compares the semantic tones of Notice. Use it for short persistent exceptions or context next to the affected record.
- `notice/separate-inline-action` — Shows separate inline action with Notice. Use it for short persistent exceptions or context next to the affected record.
- `notice/review-action` — Shows review action with Notice. Use it for short persistent exceptions or context next to the affected record.
- `notice/strong-page-level` — Shows strong page-level emphasis with Notice. Use it for one notice per page that asks the reader to act; the action is a separate button that drops below the sentence in a narrow container.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `action.onPress` — Event handlers are not settable props; use component events/actions with an app binding.

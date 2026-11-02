# Badge

> Pill-shaped label: a soft tint plus text for a category, count or state.

- Status: **stable**
- Category: Data display
- Import: `import { Badge } from "@revido-llc/kit";`
- Live docs: /design/components/badge

A pill-shaped label: tint + text for a category, count or state.

Use one Badge for every chip-like label instead of local `*Badge` stylings.
For work-item status use StatusLabel (icon + text); never communicate
state with colour alone — the label must carry the meaning.

## When to use

- Categories, tags and counts next to a title or in a table cell.
- A compact state that is not a work-item status (e.g. Draft, Overdue, Beta).

## When not to use

- Work-item status (todo, in progress, done) — use StatusLabel (icon + text).
- Actions — a Badge is not clickable; use a Button or a chip control.
- Long text — keep it to one or two words.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `BadgeSize` | `"md"` | `sm` 20px (dense tables), `md` 24px (default). |
| `tone` | `"danger" \| "info" \| "neutral" \| "primary" \| "success" \| "warning"` |  | Colour role. Defaults to `neutral`. |
| `variant` | `"dot" \| "outline" \| "soft"` |  | `soft` (tint + coloured label, default), `outline`, or `dot` (coloured dot + neutral label). |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  |  |

## Examples

### Tones × variants

Soft is the default; outline for quieter rows; dot keeps the label neutral.

```tsx
<Badge tone="success">Paid</Badge>
<Badge tone="warning" variant="outline">Due soon</Badge>
<Badge tone="danger" variant="dot">Overdue</Badge>
```

### Sizes

md (24px) by default; sm (20px) in dense tables.

```tsx
<Badge size="sm">Beta</Badge>
<Badge>Beta</Badge>
```

### With icon

Badge has no icon prop: put a Lucide icon before the label. It is sized to 12px automatically; mark it aria-hidden so the label carries the meaning.

```tsx
<Badge tone="success"><Check aria-hidden />Approved</Badge>
<Badge tone="warning" variant="outline"><AlertTriangle aria-hidden />Due soon</Badge>
<Badge size="sm" tone="info"><Info aria-hidden />Sent</Badge>
```

### In a row

A proposal row: title, client and a state badge.

```tsx
<Badge size="sm" tone="info">Sent</Badge>
```

## Tokens

- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--success-subtle` — Soft success tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.15 150 / 10%) / dark oklch(0.65 0.15 150 / 18%))
- `--warning-subtle` — Soft warning tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.13 70 / 10%) / dark oklch(0.65 0.1408 70 / 18%))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.6 0.15 27 / 10%) / dark oklch(0.65 0.15 27 / 18%))
- `--info-subtle` — Soft info tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.15 245 / 10%) / dark oklch(0.65 0.15 245 / 18%))
- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 8%) / dark oklch(1 0 75 / 10%))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)

## Related

- StatusLabel (not in the Kit yet)
- [Kbd](/design/components/kbd.md)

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
    "variant": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "dot",
            "outline",
            "soft"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "`soft` (tint + coloured label, default), `outline`, or `dot` (coloured dot\n+ neutral label)."
    },
    "tone": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "danger",
            "info",
            "neutral",
            "primary",
            "success",
            "warning"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "Colour role. Defaults to `neutral`."
    },
    "size": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "sm",
            "md"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "`sm` 20px (dense tables), `md` 24px (default).",
      "default": "md"
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string"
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

- `badge/tones-variants#success` — Soft is the default; outline for quieter rows; dot keeps the label neutral.
- `badge/tones-variants#outline` — Soft is the default; outline for quieter rows; dot keeps the label neutral.
- `badge/tones-variants#dot` — Soft is the default; outline for quieter rows; dot keeps the label neutral.
- `badge/sizes#sm` — md (24px) by default; sm (20px) in dense tables.
- `badge/sizes#soft` — md (24px) by default; sm (20px) in dense tables.
- `badge/in-a-row` — A proposal row: title, client and a state badge.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

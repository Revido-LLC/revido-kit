# Badge

> Small label: a soft tint plus text for a category, count or state. Corners follow the theme's radius.badge, a pill in the Revido theme.

- Status: **stable**
- Category: Data display
- Import: `import { Badge } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/badge

A small label: tint + text for a category, count or state. Corners follow
the theme's `radius.badge` (a pill unless the theme changes it).

Use one Badge for every chip-like label instead of local `*Badge` stylings.
For work-item status use StatusLabel (icon + text); never communicate
state with colour alone — the label must carry the meaning.

## When to use

- Categories, tags and counts next to a title or in a table cell.
- Colour-coding kinds of chips (delivery type, destination, option) with a category tone: status tones mean state, category tones mean kind.
- Using a status tone (success, warning, danger, info) to tell kinds apart: it reads as a state. Use category-1 to category-4.
- A compact state that is not a work-item status (e.g. Draft, Overdue, Beta).

## When not to use

- Work-item status (todo, in progress, done) — use StatusLabel (icon + text).
- Actions — a Badge is not clickable; use a Button or a chip control.
- Long text — keep it to one or two words.

## Keyboard

- The badge has no focus stop or keyboard action; its status text is read in document order.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `"md" \| "sm"` | `"md"` | `sm` 20px (dense tables), `md` 24px (default). |
| `tone` | `"category-1" \| "category-2" \| "category-3" \| "category-4" \| "danger" \| "info" \| "neutral" \| "primary" \| "success" \| "warning"` |  | Colour role. Defaults to `neutral`. Status tones (`neutral`, `primary`, `success`, `warning`, `danger`, `info`) mean state; category tones (`category-1`...`category-4`) mean kind and carry no status meaning. The Kit does not name the categories: the app picks one tone per kind and keeps it stable. |
| `variant` | `"dot" \| "outline" \| "soft"` |  | `soft` (tint + coloured label, default), `outline`, or `dot` (coloured dot + neutral label). |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Tones × variants

Soft is the default; outline for quieter rows; dot keeps the label neutral.

Usage fragment · Supply the application values shown below.

```tsx
<Badge tone="success">Paid</Badge>
<Badge tone="warning" variant="outline">Due soon</Badge>
<Badge tone="danger" variant="dot">Overdue</Badge>
```

### Sizes

md (24px) by default; sm (20px) in dense tables.

Usage fragment · Supply the application values shown below.

```tsx
<Badge size="sm">Beta</Badge>
<Badge>Beta</Badge>
```

### With icon

Badge has no icon prop: put a Lucide icon before the label. It is sized to 12px automatically; mark it aria-hidden so the label carries the meaning.

Usage fragment · Supply the application values shown below.

```tsx
<Badge tone="success"><Check aria-hidden />Approved</Badge>
<Badge tone="warning" variant="outline"><AlertTriangle aria-hidden />Due soon</Badge>
<Badge size="sm" tone="info"><Info aria-hidden />Sent</Badge>
```

### Category tones

Status tones (success, warning, danger, info) say what state something is in; category tones say what kind it is and carry no status. The Kit does not name the kinds: the app picks one tone per kind and keeps it. Pair each with an icon so colour is never the only signal.

Usage fragment · Supply the application values shown below.

```tsx
<Badge tone="category-1"><Package aria-hidden />Home delivery</Badge>
<Badge tone="category-2"><Globe aria-hidden />Netherlands</Badge>
<Badge tone="category-3"><Scale aria-hidden />Up to 10 kg</Badge>
<Badge tone="category-4" variant="outline"><PenLine aria-hidden />Signature</Badge>
```

### Notification counts

Soft fills are opaque, so the bell cannot show through an overlapping count. The button announces the unread count; the badge is decorative.

Usage fragment · Supply the application values shown below.

```tsx
<Button variant="ghost" size="icon-sm" className="relative" aria-label="Notifications (62 unread)">
  <Bell aria-hidden />
  <Badge size="sm" tone="primary" className="absolute -top-1 -end-1" aria-hidden="true">62</Badge>
</Button>
```

### In a row

A proposal row: title, client and a state badge.

Usage fragment · Supply the application values shown below.

```tsx
<Badge size="sm" tone="info">Sent</Badge>
```

## Tokens

- `--badge-neutral` — Opaque neutral soft badge surface, including overlaid counts. (color-mix(in srgb, oklch(0.13 0.0044 75) 11%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(1 0 75) 14%, oklch(0.165 0.005 75)))
- `--badge-primary` — Opaque primary soft badge surface, including notification counts. (color-mix(in srgb, oklch(0.548 0.205 269.41) 10%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.548 0.205 269.41) 20%, oklch(0.165 0.005 75)))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--badge-success` — Opaque success soft badge surface, including overlaid counts. (color-mix(in srgb, oklch(0.6 0.15 150) 10%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.65 0.15 150) 18%, oklch(0.165 0.005 75)))
- `--badge-warning` — Opaque warning soft badge surface, including overlaid counts. (color-mix(in srgb, oklch(0.6 0.15 70) 10%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.65 0.15 70) 18%, oklch(0.165 0.005 75)))
- `--badge-danger` — Opaque destructive soft badge surface, including overlaid counts. (color-mix(in srgb, oklch(0.6 0.15 27) 10%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.65 0.15 27) 18%, oklch(0.165 0.005 75)))
- `--badge-info` — Opaque info soft badge surface, including overlaid counts. (color-mix(in srgb, oklch(0.6 0.15 245) 10%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.65 0.15 245) 18%, oklch(0.165 0.005 75)))
- `--badge-category-1` — Opaque category 1 soft badge surface. (color-mix(in srgb, oklch(0.6 0.15 300) 10%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.65 0.15 300) 18%, oklch(0.165 0.005 75)))
- `--badge-category-2` — Opaque category 2 soft badge surface. (color-mix(in srgb, oklch(0.6 0.15 190) 10%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.65 0.15 190) 18%, oklch(0.165 0.005 75)))
- `--badge-category-3` — Opaque category 3 soft badge surface. (color-mix(in srgb, oklch(0.6 0.15 350) 10%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.65 0.15 350) 18%, oklch(0.165 0.005 75)))
- `--badge-category-4` — Opaque category 4 soft badge surface. (color-mix(in srgb, oklch(0.6 0.15 45) 10%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.65 0.15 45) 18%, oklch(0.165 0.005 75)))
- `--category-1` — Category 1 text and dot on a Badge or the page (AA). Says what KIND a chip is, never a status. (oklch(0.5 0.15 300) / dark oklch(0.78 0.13 300))
- `--category-2` — Category 2 text and dot on a Badge or the page (AA). Says what KIND a chip is, never a status. (oklch(0.5 0.0863 190) / dark oklch(0.78 0.13 190))
- `--category-3` — Category 3 text and dot on a Badge or the page (AA). Says what KIND a chip is, never a status. (oklch(0.5 0.15 350) / dark oklch(0.78 0.13 350))
- `--category-4` — Category 4 text and dot on a Badge or the page (AA). Says what KIND a chip is, never a status. (oklch(0.5 0.1429 45) / dark oklch(0.78 0.13 45))
- `--radius-badge` — Badges, tags and chips. A full pill unless the theme sets radius.badge. (9999px)

## Related

- [StatusLabel](https://kit.revido.co/components/status-label.md)
- [Kbd](https://kit.revido.co/components/kbd.md)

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
            "category-1",
            "category-2",
            "category-3",
            "category-4",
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
      "description": "Colour role. Defaults to `neutral`. Status tones (`neutral`, `primary`, `success`, `warning`,\n`danger`, `info`) mean state; category tones (`category-1`...`category-4`) mean kind and carry no\nstatus meaning. The Kit does not name the categories: the app picks one tone per kind and keeps\nit stable."
    },
    "size": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "md",
            "sm"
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

- `badge/tones-variants#success` — Soft is the default; outline for quieter rows; dot keeps the label neutral.
- `badge/tones-variants#outline` — Soft is the default; outline for quieter rows; dot keeps the label neutral.
- `badge/tones-variants#dot` — Soft is the default; outline for quieter rows; dot keeps the label neutral.
- `badge/sizes#sm` — md (24px) by default; sm (20px) in dense tables.
- `badge/sizes#soft` — md (24px) by default; sm (20px) in dense tables.
- `badge/in-a-row` — A proposal row: title, client and a state badge.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

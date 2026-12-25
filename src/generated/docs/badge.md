# Badge

> Small read-only label: a colored dot for what kind, a soft tint for what state.

- Status: **stable**
- Category: Data display
- Import: `import { Badge } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/badge

A small read-only label. A category is a dot, ring and neutral text; a state
is a soft tint with text (and an icon) in the same hue, so the two never look
alike. Corners follow the theme's `radius.badge`.

Use one Badge for every label instead of local `*Badge` stylings. For
work-item status use StatusLabel; for something people can press or remove
use Chip. Never communicate state with color alone: the text carries it.

## When to use

- What kind something is, with a category tone (dot).
- What state it is in, with a status tone (tint).

## When not to use

- Work-item status: use StatusLabel.
- Something to press or remove: use Chip.
- Counts: use CountChip.
- A status tone to tell kinds apart: it reads as a state.

## Keyboard

- The badge has no focus stop or keyboard action; its status text is read in document order.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` | `ReactNode` |  | Icon or tiny picture before the text. Replaces the dot. Decorative. |
| `size` | `"md" \| "sm"` |  | `sm` 20px (dense tables), `md` 24px (default). |
| `tone` | `"category-1" \| "category-2" \| "category-3" \| "category-4" \| "category-5" \| "category-6" \| "category-7" \| "category-8" \| "danger" \| "info" \| "neutral" \| "prim…` |  | Status tones mean state. Category tones (`category-1` to `category-8`) mean kind: pick one per kind and keep it. Default `neutral`. |
| `variant` | `"dot" \| "outline" \| "plain" \| "soft"` |  | `soft` (tint), `outline`, `dot` (ring + colored dot) or `plain` (dot without ring, for dense lists). Default `dot` for category tones, `soft` for status tones. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### Tones × variants

Soft is the default for a state.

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

`icon` is decorative: the text carries the meaning.

Usage fragment · Supply the application values shown below.

```tsx
<Badge tone="success" icon={<Check />}>Approved</Badge>
```

### Category tones

Eight tones that say what kind something is. Pick one per kind and keep it; set your own in the theme with `colors.categories`.

Usage fragment · Supply the application values shown below.

```tsx
<Badge tone="category-1">Design</Badge>
<Badge tone="category-2" variant="plain" size="sm">Research</Badge>
<Badge tone="category-3" icon={<Scale />}>Legal</Badge>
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
- `--category-1` — Category 1 text and icons on its badge, a card or the page (AA). Says what KIND a chip is, never a status. (oklch(0.5 0.15 300) / dark oklch(0.78 0.13 300))
- `--category-1-dot` — Category 1 dot, 3:1 or better on a card, the page and a selected row. (oklch(0.45 0.15 300) / dark oklch(0.62 0.185 300))
- `--badge-category-1` — Opaque category 1 soft badge surface. (color-mix(in srgb, oklch(0.6 0.15 300) 10%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.65 0.15 300) 18%, oklch(0.165 0.005 75)))
- `--radius-badge` — Badges, tags and chips. A full pill unless the theme sets radius.badge. (9999px)

## Related

- [Chip](https://kit.revido.co/components/chip.md)
- [CountChip](https://kit.revido.co/components/count-chip.md)
- [StatusLabel](https://kit.revido.co/components/status-label.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `icon`, `children`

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
            "plain",
            "soft"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "`soft` (tint), `outline`, `dot` (ring + colored dot) or `plain` (dot without ring, for\ndense lists). Default `dot` for category tones, `soft` for status tones."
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
            "category-5",
            "category-6",
            "category-7",
            "category-8",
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
      "description": "Status tones mean state. Category tones (`category-1` to `category-8`) mean kind: pick one per\nkind and keep it. Default `neutral`."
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
      "description": "`sm` 20px (dense tables), `md` 24px (default)."
    },
    "icon": {
      "x-kit": "node",
      "description": "Icon or tiny picture before the text. Replaces the dot. Decorative."
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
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

- `badge/tones-variants#success` — Soft is the default for a state.
- `badge/tones-variants#outline` — Soft is the default for a state.
- `badge/tones-variants#dot` — Soft is the default for a state.
- `badge/sizes#sm` — md (24px) by default; sm (20px) in dense tables.
- `badge/sizes#default` — md (24px) by default; sm (20px) in dense tables.
- `badge/category-tones#category-1` — Eight tones that say what kind something is. Pick one per kind and keep it; set your own in the theme with `colors.categories`.
- `badge/category-tones#plain` — Eight tones that say what kind something is. Pick one per kind and keep it; set your own in the theme with `colors.categories`.
- `badge/in-a-row` — A proposal row: title, client and a state badge.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

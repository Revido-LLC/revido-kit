# CountChip

> Readable count pill for tabs, nav items and section headers, with a solid attention tone and an icon overlay.

- Status: **stable**
- Category: Data display
- Import: `import { CountChip } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/count-chip

One readable count style: tabs, nav items, section headers and icon badges. Zero renders nothing for overlays.
Not for status labels (use Badge) or metrics (use StatCard).

## When to use

- Counts beside a label (tabs, nav, section headers).
- Unread or needs-action totals on an icon (overlay).

## When not to use

- Status or category labels — use Badge.
- Headline metrics — use StatCard.

## Keyboard

- The count chip has no focus stop; its count is read with the surrounding content.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `count` (required) | `number` |  | The count. Values above `max` show as `{max}+`. |
| `announce` | `boolean` | `false` | Keep the number in the accessible name (e.g. inside a tab). Otherwise it is decorative and the label carries it. |
| `max` | `number` | `99` | Largest value shown exactly. Default 99. |
| `overlay` | `boolean` | `false` | Sit on an icon's corner (nav rail, tab bar): smaller, with a ring that separates it from the icon. |
| `size` | `"md" \| "sm"` | `"sm"` | Control size for the count chip; choose a compact size in dense layouts or a larger size for touch targets. |
| `tone` | `"neutral" \| "attention"` | `"neutral"` | `attention` is a solid primary pill for unread/needs-action counts; `neutral` for plain totals. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Tones

Compares the semantic tones of CountChip. Use it for counts beside a label (tabs, nav, section headers).

Usage fragment · Supply the application values shown below.

```tsx
<CountChip count={12} />
<CountChip count={unread} tone="attention" />
```

### Icon overlay

Shows icon overlay with CountChip. Use it for counts beside a label (tabs, nav, section headers).

Usage fragment · Supply the application values shown below.

```tsx
<span className="relative"><Icon as={Inbox} /><CountChip count={unread} tone="attention" overlay /></span>
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-foreground` — Role: contrasting text on the brand action fill tier. Text on primary fills. (oklch(1 0 75))
- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- [Badge](https://kit.revido.co/components/badge.md)
- [Tabs](https://kit.revido.co/components/tabs.md)
- [Sidebar](https://kit.revido.co/components/sidebar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "count": {
      "type": "number",
      "description": "The count. Values above `max` show as `{max}+`."
    },
    "max": {
      "type": "number",
      "description": "Largest value shown exactly. Default 99.",
      "default": 99
    },
    "tone": {
      "type": "string",
      "enum": [
        "neutral",
        "attention"
      ],
      "description": "`attention` is a solid primary pill for unread/needs-action counts; `neutral` for plain totals.",
      "default": "neutral"
    },
    "size": {
      "type": "string",
      "enum": [
        "md",
        "sm"
      ],
      "description": "Control size for the count chip; choose a compact size in dense layouts or a larger size for touch targets.",
      "default": "sm"
    },
    "overlay": {
      "type": "boolean",
      "description": "Sit on an icon's corner (nav rail, tab bar): smaller, with a ring that separates it from the icon.",
      "default": false
    },
    "announce": {
      "type": "boolean",
      "description": "Keep the number in the accessible name (e.g. inside a tab). Otherwise it is decorative and the label carries it.",
      "default": false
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
    "count"
  ]
}
```

## Candidates

- `count-chip/tones#count-chip` — Compares the semantic tones of CountChip. Use it for counts beside a label (tabs, nav, section headers).

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

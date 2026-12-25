# AnnouncementBadge

> Compound pill pairing a short lead badge with an announcement message and an optional sanitized link.

- Status: **beta**
- Category: Data display
- Import: `import { AnnouncementBadge } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/announcement-badge

Compound pill pairing a short lead badge (`"New"`, `"v0.25"`) with an announcement
message and an optional sanitized link. Use Badge for single tags and Notice for
regional status messages with wrap-friendly text.

## When to use

- Release callouts, beta banners, or hero changelog links without hand-assembling Badge + Icon + Link.
- Keep `lead` to 1–2 short words and pass registered Lucide kebab icon names for JSON composition.

## When not to use

- Single status tags or counts — use Badge or CountChip.
- Wrap-friendly inline alerts or retry banners — use Notice or Callout.

## Keyboard

- Tab — move focus when `href` is set.
- Enter — follow the link when `href` is set.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `lead` (required) | `string` |  | Short inner badge text at the inline start (e.g. `"New"`, `"v0.25"`, `"Beta"`). |
| `title` (required) | `string` |  | Primary announcement text shown beside the lead chip. |
| `href` | `string` |  | Optional destination URL; validated via `isSafeHref`. Unsafe schemes degrade to a non-interactive pill. |
| `icon` | `"bell" \| "check" \| "chevron-down" \| "chevron-left" \| "chevron-right" \| "chevron-up" \| "circle-help" \| "clipboard" \| "file-text" \| "flag" \| "folder-kanban" \| …` |  | Optional registered Lucide kebab icon name displayed before `title` for JSON composition. |
| `tone` | `"danger" \| "info" \| "neutral" \| "primary" \| "success" \| "warning"` | `"primary"` | Semantic status tone applied to the lead chip (`"surface"`) or outer pill (`"soft"`). |
| `variant` | `AnnouncementBadgeVariant` | `"surface"` | `"surface"` frames a raised pill with a tinted inner Badge; `"soft"` tints the outer pill with a raised inner chip. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Variants and links

Surface and soft compound pills in static and linked modes.

Usage fragment · Supply the application values shown below.

```tsx
<AnnouncementBadge lead="New" title="Circular gauges are live" icon="sparkles" href="/changelog" />
<AnnouncementBadge variant="soft" tone="success" lead="v0.25" title="Release notes published" href="/releases" />
```

### One icon inside the lead pill

The leading icon joins the lead chip instead of floating beside it, in both variants.

Usage fragment · Supply the application values shown below.

```tsx
<AnnouncementBadge lead="New" title="Icon sits inside the pill" icon="sparkles" />
```

### Semantic tones

Lead chip adapts across neutral, primary, success, warning, danger, and info tones.

Usage fragment · Supply the application values shown below.

```tsx
<AnnouncementBadge tone="warning" lead="Notice" title="Rate limit update" />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--border-strong` — Emphasised separators: hovered cards, split views. (oklch(0.13 0.0044 75 / 26%) / dark oklch(1 0 75 / 24%))
- `--badge-primary` — Opaque primary soft badge surface, including notification counts. (color-mix(in srgb, oklch(0.548 0.205 269.41) 10%, oklch(0.99 0.0022 75)) / dark color-mix(in srgb, oklch(0.548 0.205 269.41) 20%, oklch(0.165 0.005 75)))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-badge` — Badges, tags and chips. A full pill unless the theme sets radius.badge. (9999px)

## Related

- [Badge](https://kit.revido.co/components/badge.md)
- [Notice](https://kit.revido.co/components/notice.md)
- [Icon](https://kit.revido.co/components/icon.md)
- [Link](https://kit.revido.co/components/link.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "lead": {
      "type": "string",
      "description": "Short inner badge text at the inline start (e.g. `\"New\"`, `\"v0.25\"`, `\"Beta\"`)."
    },
    "title": {
      "type": "string",
      "description": "Primary announcement text shown beside the lead chip."
    },
    "tone": {
      "type": "string",
      "enum": [
        "danger",
        "info",
        "neutral",
        "primary",
        "success",
        "warning"
      ],
      "description": "Semantic status tone applied to the lead chip (`\"surface\"`) or outer pill (`\"soft\"`).",
      "default": "primary"
    },
    "variant": {
      "type": "string",
      "enum": [
        "surface",
        "soft"
      ],
      "description": "`\"surface\"` frames a raised pill with a tinted inner Badge; `\"soft\"` tints the outer pill with a raised inner chip.",
      "default": "surface"
    },
    "icon": {
      "type": "string",
      "enum": [
        "bell",
        "check",
        "chevron-down",
        "chevron-left",
        "chevron-right",
        "chevron-up",
        "circle-help",
        "clipboard",
        "file-text",
        "flag",
        "folder-kanban",
        "folder-open",
        "inbox",
        "info",
        "mail",
        "message-square",
        "minus",
        "octagon-alert",
        "pencil",
        "plus",
        "revido-assistant",
        "search",
        "settings",
        "sparkles",
        "trash-2",
        "user",
        "users",
        "x"
      ],
      "description": "Optional registered Lucide kebab icon name displayed before `title` for JSON composition."
    },
    "href": {
      "type": "string",
      "description": "Optional destination URL; validated via `isSafeHref`. Unsafe schemes degrade to a non-interactive pill."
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
    "lead",
    "title"
  ]
}
```

## Candidates

- `announcement-badge/variants-and-links#circular-gauges-are-live` — Surface and soft compound pills in static and linked modes.
- `announcement-badge/variants-and-links#soft` — Surface and soft compound pills in static and linked modes.
- `announcement-badge/one-icon-inside-the-lead-pill` — The leading icon joins the lead chip instead of floating beside it, in both variants.
- `announcement-badge/semantic-tones` — Lead chip adapts across neutral, primary, success, warning, danger, and info tones.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

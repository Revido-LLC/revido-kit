# Icon

> Optically sized Lucide glyphs and tinted tiles with semantic tones and accessible labels.

- Status: **stable**
- Category: Data display
- Import: `import { Icon, IconTile } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/icon

A Lucide glyph with optical sizing, semantic colour and accessible naming.
Use beside labels or in a labelled Button. For a tinted entity marker use
IconTile. A label exposes role="img"; otherwise the glyph is decorative.
This is a display primitive with no keyboard interaction.

## When to use

- Icon beside text, in a labelled action, or as a standalone labelled image.
- Use `name="revido-assistant"` for the Revido assistant and let the default tone follow a Button or Link label.
- IconTile for empty states, settings rows, notifications and entity markers.

## When not to use

- Actions without a Button — these display primitives have no keyboard interaction.
- Colour alone to communicate status — keep a visible text label.

## Keyboard

- The icon adds no keyboard action; decorative icons are hidden from assistive technology.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `as` | `LucideIcon` |  | Lucide component to render, e.g. `as={Inbox}`. |
| `label` | `string` |  | Accessible name for a standalone image. Omit beside visible text. |
| `name` | `"bell" \| "check" \| "chevron-down" \| "chevron-left" \| "chevron-right" \| "chevron-up" \| "circle-help" \| "clipboard" \| "file-text" \| "flag" \| "folder-kanban" \| …` |  | Registered Lucide kebab name for JSON composition. Supply name or as. |
| `size` | `"lg" \| "md" \| "sm" \| "xl" \| "xs"` | `"md"` | Optical size; md (16px) by default. Strokes are 1.25 / 1.5 / 1.75px. |
| `tone` | `"inherit" \| "danger" \| "default" \| "info" \| "primary" \| "secondary" \| "success" \| "tertiary" \| "warning"` | `"default"` | Semantic text color. The default follows Button and Link labels inside those actions. Use `inherit` elsewhere to match surrounding text. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Sizes × tones

12 / 14 / 16 / 20 / 24px glyphs use non-scaling 1.25 / 1.5 / 1.75px strokes.

Usage fragment · Supply the application values shown below.

```tsx
<Icon as={Inbox} />
<Icon name="revido-assistant" size="xl" tone="primary" label="AI assistance" />
```

### Tile shapes × variants

Soft tints, outlined markers and solid fills, with square or circular containers.

Usage fragment · Supply the application values shown below.

```tsx
<IconTile as={Inbox} tone="primary" />
<IconTile as={Check} tone="success" shape="circle" variant="solid" />
```

### Tile sizes

24 / 32 / 40px containers use 12 / 16 / 20px glyphs by default.

Usage fragment · Supply the application values shown below.

```tsx
<IconTile as={Inbox} size="sm" />
<IconTile as={Inbox} size="lg" />
```

### Named glyphs

Registered Lucide kebab names compose from JSON without importing components.

Usage fragment · Supply the application values shown below.

```tsx
<Icon name="inbox" label="Inbox" />
<IconTile name="folder-open" tone="primary" label="Projects" />
```

### Ring

Layered border and soft outer halo for hero headers and empty states.

Usage fragment · Supply the application values shown below.

```tsx
<IconTile name="sparkles" variant="ring" tone="primary" size="lg" />
```

### In context

An empty inbox, a settings row and a notification keep their meaning in nearby text.

Usage fragment · Supply the application values shown below.

```tsx
<IconTile as={Settings} tone="primary" />
<span>Workspace settings</span>

// Preserve stored identification colors; ordinary UI uses semantic tone.
<IconTile as={Layers} colors={{ background: moduleBackground, foreground: moduleForeground }} />
<IconTile variant="dot" colors={{ background: moduleColor }} />
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-foreground` — Role: contrasting text on the brand action fill tier. Text on primary fills. (oklch(1 0 75))
- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--success` — Role: success feedback tier. success text, icons and solid fills (AA on surfaces). (oklch(0.5 0.13 150) / dark oklch(0.79 0.13 150))
- `--warning` — Role: warning feedback tier. warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--info` — Role: informational feedback tier. info text, icons and solid fills (AA on surfaces). (oklch(0.52 0.1309 245) / dark oklch(0.79 0.1141 245))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--radius-card` — Cards and panels. (0.5rem)
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)

## Related

- [Button](https://kit.revido.co/components/button.md)
- [EmptyState](https://kit.revido.co/components/empty-state.md)
- [StatusIcon](https://kit.revido.co/components/status-icon.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "name": {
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
        "search",
        "settings",
        "sparkles",
        "trash-2",
        "user",
        "users",
        "x",
        "revido-assistant"
      ]
    },
    "size": {
      "type": "string",
      "enum": [
        "lg",
        "md",
        "sm",
        "xl",
        "xs"
      ],
      "description": "Optical size; md (16px) by default. Strokes are 1.25 / 1.5 / 1.75px.",
      "default": "md"
    },
    "tone": {
      "type": "string",
      "enum": [
        "inherit",
        "danger",
        "default",
        "info",
        "primary",
        "secondary",
        "success",
        "tertiary",
        "warning"
      ],
      "description": "Semantic text color. The default follows Button and Link labels inside those actions. Use `inherit` elsewhere to match surrounding text.",
      "default": "default"
    },
    "label": {
      "type": "string",
      "description": "Accessible name for a standalone image. Omit beside visible text."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "target": {
      "type": "string"
    },
    "type": {
      "type": "string"
    },
    "href": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "name"
  ]
}
```

## Candidates

- `icon/sizes-tones#xl` — 12 / 14 / 16 / 20 / 24px glyphs use non-scaling 1.25 / 1.5 / 1.75px strokes.
- `icon/named-glyphs#inbox` — Registered Lucide kebab names compose from JSON without importing components.
- `icon/named-glyphs` — Registered Lucide kebab names compose from JSON without importing components.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `as` — Function/render prop requires application code; it is not a literal or binding.

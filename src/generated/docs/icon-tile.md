# IconTile

> A tinted Lucide marker for empty states, settings, notifications and entities.

- Status: **stable**
- Category: Data display
- Import: `import { IconTile } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/icon-tile

A tinted Lucide marker for empty states, settings, notifications and entities.
Use Icon for plain inline glyphs and Button for actions; the tile itself is
non-interactive. A labelled tile is one image with a decorative child SVG.
Semantic fill/foreground pairs work in both light and dark themes.
Use colors only for stored entity colors (not feedback intent); the app
supplies the existing background/foreground pair. Dot markers need no glyph.

## When to use

- Use IconTile in Icon.

## When not to use

- Use Icon for the full pattern.

## Keyboard

- The icon adds no keyboard action; decorative icons are hidden from assistive technology.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `as` | `LucideIcon` |  | Lucide component to render, e.g. `as={Inbox}`. |
| `colors` | `{ background: string; foreground?: string; }` |  | Stored entity-identification colors, preserved through scoped CSS variables. Standard UI uses tone. |
| `iconSize` | `"lg" \| "md" \| "sm" \| "xl" \| "xs"` |  | Optional glyph size; otherwise sm/md/lg tiles use xs/md/lg icons. |
| `label` | `string` |  | Accessible name. Omit when nearby text already names the marker. |
| `name` | `"bell" \| "check" \| "chevron-down" \| "chevron-left" \| "chevron-right" \| "chevron-up" \| "circle-help" \| "clipboard" \| "file-text" \| "flag" \| "folder-kanban" \| …` |  | Registered Lucide kebab name for JSON composition. Supply name or as. |
| `shape` | `IconTileShape` | `"square"` | square (control/card radius) or circle. |
| `size` | `IconTileSize` | `"md"` | Container: sm 24px, md 32px (default), lg 40px. |
| `tone` | `"danger" \| "default" \| "info" \| "primary" \| "secondary" \| "success" \| "tertiary" \| "warning"` | `"default"` | Semantic role; default/secondary/tertiary use neutral surfaces. |
| `variant` | `IconTileVariant` | `"soft"` | soft tint (default), outline, solid with on-colour glyph, ring with a layered semantic halo, or an 8px dot without a glyph. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Icon](https://kit.revido.co/components/icon.md) for the complete composition.

## Examples

### Tile shapes × variants

Shows IconTile in the Icon pattern. Use it when composing that part of Icon.

Usage fragment · Supply the application values shown below.

```tsx
<IconTile as={Inbox} tone="primary" />
<IconTile as={Check} tone="success" shape="circle" variant="solid" />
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
        "sm",
        "md",
        "lg"
      ],
      "description": "Container: sm 24px, md 32px (default), lg 40px.",
      "default": "md"
    },
    "iconSize": {
      "type": "string",
      "enum": [
        "lg",
        "md",
        "sm",
        "xl",
        "xs"
      ],
      "description": "Optional glyph size; otherwise sm/md/lg tiles use xs/md/lg icons."
    },
    "shape": {
      "type": "string",
      "enum": [
        "square",
        "circle"
      ],
      "description": "square (control/card radius) or circle.",
      "default": "square"
    },
    "variant": {
      "type": "string",
      "enum": [
        "soft",
        "outline",
        "solid",
        "ring",
        "dot"
      ],
      "description": "soft tint (default), outline, solid with on-colour glyph, ring with a layered semantic halo, or an 8px dot without a glyph.",
      "default": "soft"
    },
    "tone": {
      "type": "string",
      "enum": [
        "danger",
        "default",
        "info",
        "primary",
        "secondary",
        "success",
        "tertiary",
        "warning"
      ],
      "description": "Semantic role; default/secondary/tertiary use neutral surfaces.",
      "default": "default"
    },
    "label": {
      "type": "string",
      "description": "Accessible name. Omit when nearby text already names the marker."
    },
    "colors": {
      "type": "object",
      "properties": {
        "background": {
          "type": "string"
        },
        "foreground": {
          "type": "string"
        }
      },
      "required": [
        "background"
      ],
      "additionalProperties": false,
      "description": "Stored entity-identification colors, preserved through scoped CSS variables. Standard UI uses tone."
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
    "name"
  ]
}
```

## Candidates

- `icon-tile/named-glyphs#primary` — Registered Lucide kebab names compose from JSON without importing components.
- `icon-tile/ring` — Layered border and soft outer halo for hero headers and empty states.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `as` — Function/render prop requires application code; it is not a literal or binding.

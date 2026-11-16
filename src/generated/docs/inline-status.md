# InlineStatus

> Small tone-and-icon text inside captions, with optional source detail on focus or hover.

- Status: **stable**
- Category: Data display
- Import: `import { InlineStatus } from "@revido-llc/kit";`
- Live docs: /design/components/inline-status

Small tone-and-icon text without badge chrome, for Meter captions and rail
context. Tooltip detail is available on hover and keyboard focus.
Use Badge for a standalone category, Notice for a problem requiring attention.

## When to use

- Measurement coverage and quiet status inside a Meter caption.

## When not to use

- Standalone categories — use Badge.
- Problems requiring attention — use Notice.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` | `LucideIcon` |  |  |
| `tone` | `InlineStatusTone` | `"neutral"` |  |
| `tooltip` | `string` |  |  |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |

## Examples

### Tones

```tsx
<InlineStatus tone="success">Measurements complete</InlineStatus>
```

### Meter caption

```tsx
<Meter label="Planned progress" value={11} size="sm" showHeader={false} details="11% of items complete" trailing={<InlineStatus tone="warning" tooltip="Eight items are missing measurements.">Partial · 8 missing</InlineStatus>} />
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--warning` — warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--success` — success text, icons and solid fills (AA on surfaces). (oklch(0.5 0.13 150) / dark oklch(0.79 0.13 150))
- `--destructive` — destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.68 0.19 27))
- `--info` — info text, icons and solid fills (AA on surfaces). (oklch(0.52 0.1309 245) / dark oklch(0.79 0.1141 245))

## Related

- [Meter](/design/components/meter.md)
- [Badge](/design/components/badge.md)
- [Notice](/design/components/notice.md)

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
        "success",
        "warning",
        "danger",
        "info"
      ],
      "default": "neutral"
    },
    "icon": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
    },
    "tooltip": {
      "type": "string"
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

- `inline-status/tones` — Tones

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `icon` — Function/render prop requires application code; it is not a literal or binding.

# InlineStatus

> Small tone-and-icon text inside captions, with optional source detail on focus or hover.

- Status: **stable**
- Category: Data display
- Import: `import { InlineStatus } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/inline-status

Small tone-and-icon text without badge chrome, for Meter captions and rail
context. Tooltip detail is available on hover and keyboard focus.
Use Badge for a standalone category, Notice for a problem requiring attention.

## When to use

- Measurement coverage and quiet status inside a Meter caption.

## When not to use

- Standalone categories — use Badge.
- Problems requiring attention — use Notice.

## Keyboard

- The status adds no focus stop; its text or tooltip is read with the surrounding content.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` | `LucideIcon` |  | Replaces the tone's icon. |
| `tone` | `InlineStatusTone` | `"neutral"` | Colour and default icon by meaning. |
| `tooltip` | `string` |  | Explains the status on hover, focus or press. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Tones

Compares the semantic tones of InlineStatus. Use it for measurement coverage and quiet status inside a Meter caption.

Usage fragment · Supply the application values shown below.

```tsx
<InlineStatus tone="success">Measurements complete</InlineStatus>
```

### Meter caption

Shows meter caption with InlineStatus. Use it for measurement coverage and quiet status inside a Meter caption.

Usage fragment · Supply the application values shown below.

```tsx
<Meter label="Planned progress" value={11} size="sm" showHeader={false} details="11% of items complete" trailing={<InlineStatus tone="warning" tooltip="Eight items are missing measurements.">Partial · 8 missing</InlineStatus>} />
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--warning` — Role: warning feedback tier. warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--success` — Role: success feedback tier. success text, icons and solid fills (AA on surfaces). (oklch(0.5 0.13 150) / dark oklch(0.79 0.13 150))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--info` — Role: informational feedback tier. info text, icons and solid fills (AA on surfaces). (oklch(0.52 0.1309 245) / dark oklch(0.79 0.1141 245))

## Related

- [Meter](https://kit.revido.co/components/meter.md)
- [Badge](https://kit.revido.co/components/badge.md)
- [Notice](https://kit.revido.co/components/notice.md)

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
        "success",
        "warning",
        "danger",
        "info"
      ],
      "description": "Colour and default icon by meaning.",
      "default": "neutral"
    },
    "icon": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Replaces the tone's icon."
    },
    "tooltip": {
      "type": "string",
      "description": "Explains the status on hover, focus or press."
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

- `inline-status/tones` — Compares the semantic tones of InlineStatus. Use it for measurement coverage and quiet status inside a Meter caption.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `icon` — Function/render prop requires application code; it is not a literal or binding.

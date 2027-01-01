# StatCardAction

> Compact ghost button for a StatCard footer.

- Status: **stable**
- Category: Data display
- Import: `import { StatCardAction } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/stat-card-action

Compact ghost button for a StatCard footer. Uses the same pill chrome as
`Button variant="ghost" size="xs"` so it reads as a control, not body text.
Prefer this over `Button variant="link"` inside metric cards.

## When to use

- Use StatCardAction in StatCard.

## When not to use

- Use StatCard for the full pattern.

## Keyboard

- The metric card itself is not a focus stop. Tab reaches StatCardAction when present; Enter or Space activates its button, and Enter follows its link.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Text or icon of the action. |
| `aria-label` | `string` |  | Accessible name, needed for an icon alone. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `href` | `string` |  | Navigate through the Kit router when set. |
| `isDisabled` | `boolean` |  | Turns the action off. |
| `onPress` | `(() => void)` |  | In-app press handler (filter, switch tab, open a related list). |

## Sample

Short and complete, with made-up data.

```tsx
import { StatCardAction, StatCard } from "@revido/kit";

export function Example() {
  return (
    <StatCard label="Open invoices" value="12" action={<StatCardAction href="/invoices">View all</StatCardAction>} />
  );
}
```

See [StatCard](https://kit.revido.co/components/stat-card.md) for the complete composition.

## Examples

### Pressable cards

Shows StatCardAction in the StatCard pattern. Use it when composing that part of StatCard.

Usage fragment · Supply the application values shown below.

```tsx
<StatCard
  pressable
  label="Orders to process"
  value="13"
  action={<StatCardAction href="/orders">Process orders</StatCardAction>}
/>
```

## Tokens

- `--card` — Role: raised surface tier; alias of background-raised. shadcn alias of background-raised for Card. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--radius-card` — Cards and panels. (0.75rem)
- `--shadow-card` — Card elevation, scaled by the theme's shadow.card. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark 0 0 #0000)

## Related

- [Card](https://kit.revido.co/components/card.md)
- [PageSummary](https://kit.revido.co/components/page-summary.md)
- [Badge](https://kit.revido.co/components/badge.md)
- [Button](https://kit.revido.co/components/button.md)
- [StatCardAction](https://kit.revido.co/components/stat-card-action.md)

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
    "children": {
      "x-kit": "node",
      "description": "Text or icon of the action."
    },
    "href": {
      "type": "string",
      "description": "Navigate through the Kit router when set."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Turns the action off."
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "children"
  ]
}
```

### Events

```json
[
  {
    "name": "onPress",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `stat-card-action/sample` — A short, complete StatCardAction.
- `stat-card-action/pressable-cards` — With `pressable` the whole card goes where its action goes: one link for the keyboard, the card shows a hover border. Use it for dashboard tiles that each open a list.

## Unsupported props

- `onPress` — Event handler; use component events/actions with an app binding.

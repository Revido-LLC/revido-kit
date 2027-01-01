# StatCard

> Labelled metric on a Card — pipeline totals, forecast, overdue counts.

- Status: **stable**
- Category: Data display
- Import: `import { StatCard, StatCardAction } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/stat-card

A single labelled metric on a Card surface — pipeline totals, forecast,
overdue counts. Use in a `PageSummary` row or a metrics strip. Footer
actions go in `action` via `StatCardAction` and pin to the bottom so a grid
of cards lines up. With `pressable` the whole card goes where its action goes.

Hierarchy: the value is primary, the label is secondary text, and the action is quieter than
the label (tertiary, underlined; cobalt on hover or press).

## When to use

- PageSummary metrics, dashboard KPI strips, report headlines.

## When not to use

- Interactive cards that open a record — use Card variant="interactive". A metric that opens its list is a StatCard with `pressable`.
- Long prose or lists — StatCard is for one number.
- Primary page actions — use Button, not StatCardAction.

## Keyboard

- The metric card itself is not a focus stop. Tab reaches StatCardAction when present; Enter or Space activates its button, and Enter follows its link.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `ReactNode` |  | Metric label (e.g. “Pipeline”). |
| `value` (required) | `ReactNode` |  | The number or short value, in tabular numerals. In a narrow card a number gets smaller and stays whole. |
| `action` | `ReactNode` |  | Optional drill-down control pinned to the bottom of the card — typically a `StatCardAction` (“View invoices”). Cards in a grid stretch to equal height so every action sits on the same baseline. Set `pressable` to make the whole card open the action. |
| `detail` | `ReactNode` |  | Optional context under the value (period, unit, delta). Always above the action. |
| `icon` | `ComponentType<{ className?: string; "aria-hidden"?: boolean; }>` |  | Optional leading icon next to the label. |
| `pressable` | `boolean` | `false` | The whole card presses its `StatCardAction`: a press anywhere on the card goes where the action goes, and the card shows a hover border. It stays one link for keyboards and screen readers (the action's), so there is no second tab stop. Needs an `action`. |
| `valueClassName` | `string` |  | Extra classes on the value (e.g. `text-success`). |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### Pressable cards

With `pressable` the whole card goes where its action goes: one link for the keyboard, the card shows a hover border. Use it for dashboard tiles that each open a list.

Usage fragment · Supply the application values shown below.

```tsx
<StatCard
  pressable
  label="Orders to process"
  value="13"
  action={<StatCardAction href="/orders">Process orders</StatCardAction>}
/>
```

### Metrics row

Shows metrics row with StatCard. Use it for pageSummary metrics, dashboard KPI strips, report headlines.

Usage fragment · Supply the application values shown below.

```tsx
<StatCard label="Pipeline" value="$128k" detail="12 open" />
<StatCard label="Won (MTD)" value="$42k" detail="+8%" valueClassName="text-success" />
```

### In a narrow place

A number stays whole: it gets smaller where the card has no room for it at full size.

Usage fragment · Supply the application values shown below.

```tsx
<StatCard label="Revenue" value="€1.284.500,00" />
```

### Aligned footer actions

Shows aligned footer actions with StatCard. Use it for pageSummary metrics, dashboard KPI strips, report headlines.

Usage fragment · Supply the application values shown below.

```tsx
<StatCard
  label="Receivables"
  value="$73.5k"
  detail="12 open"
  action={<StatCardAction onPress={openOutstanding}>View outstanding</StatCardAction>}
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

- Slots: `label`, `value`, `detail`, `action`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "x-kit": "node",
      "description": "Metric label (e.g. “Pipeline”)."
    },
    "value": {
      "x-kit": "node",
      "description": "The number or short value, in tabular numerals. In a narrow card a number gets smaller and stays whole."
    },
    "detail": {
      "x-kit": "node",
      "description": "Optional context under the value (period, unit, delta). Always above the action."
    },
    "action": {
      "x-kit": "node",
      "description": "Optional drill-down control pinned to the bottom of the card — typically a\n`StatCardAction` (“View invoices”). Cards in a grid stretch to equal height\nso every action sits on the same baseline. Set `pressable` to make the\nwhole card open the action."
    },
    "icon": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "propTypes": {
              "x-kit-unsupported": "any has no JSON value contract.",
              "description": "Ignored by React."
            },
            "contextType": {
              "$ref": "#/definitions/shared1"
            },
            "defaultProps": {
              "type": "object",
              "properties": {
                "className": {
                  "type": "string"
                },
                "aria-hidden": {
                  "type": "boolean"
                }
              },
              "additionalProperties": false
            },
            "displayName": {
              "type": "string",
              "description": "Used in debugging messages. You might want to set it\nexplicitly if you want to display a different name for\ndebugging purposes."
            },
            "getDerivedStateFromProps": {
              "$ref": "#/definitions/shared1"
            },
            "getDerivedStateFromError": {
              "$ref": "#/definitions/shared1"
            }
          },
          "additionalProperties": false
        },
        {
          "$ref": "#/definitions/shared1"
        }
      ],
      "description": "Optional leading icon next to the label."
    },
    "valueClassName": {
      "type": "string",
      "description": "Extra classes on the value (e.g. `text-success`)."
    },
    "pressable": {
      "type": "boolean",
      "description": "The whole card presses its `StatCardAction`: a press anywhere on the card goes where the\naction goes, and the card shows a hover border. It stays one link for keyboards and screen\nreaders (the action's), so there is no second tab stop. Needs an `action`.",
      "default": false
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
  "x-kit-aria": true,
  "required": [
    "label",
    "value"
  ],
  "definitions": {
    "shared1": {
      "x-kit-unsupported": "Function or render prop; needs app code."
    }
  }
}
```

## Candidates

- `stat-card/pressable-cards` — With `pressable` the whole card goes where its action goes: one link for the keyboard, the card shows a hover border. Use it for dashboard tiles that each open a list.
- `stat-card/metrics-row#pipeline` — Shows metrics row with StatCard. Use it for pageSummary metrics, dashboard KPI strips, report headlines.
- `stat-card/metrics-row#won-mtd` — Shows metrics row with StatCard. Use it for pageSummary metrics, dashboard KPI strips, report headlines.
- `stat-card/in-a-narrow-place` — A number stays whole: it gets smaller where the card has no room for it at full size.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `icon.propTypes` — any has no JSON value contract.
- `icon.contextType` — Function or render prop; needs app code.
- `icon.getDerivedStateFromProps` — Function or render prop; needs app code.
- `icon.getDerivedStateFromError` — Function or render prop; needs app code.
- `icon` — Function or render prop; needs app code.

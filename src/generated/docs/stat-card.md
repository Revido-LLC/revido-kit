# StatCard

> Labelled metric on a Card — pipeline totals, forecast, overdue counts.

- Status: **stable**
- Category: Data display
- Import: `import { StatCard, StatCardAction } from "@revido-llc/kit";`
- Live docs: /design/components/stat-card

A single labelled metric on a Card surface — pipeline totals, forecast,
overdue counts. Use in a `PageSummary` row or a metrics strip. Footer
actions go in `action` via `StatCardAction` and pin to the bottom so a grid
of cards lines up; for a pressable whole card use `Card variant="interactive"`.

## When to use

- PageSummary metrics, dashboard KPI strips, report headlines.

## When not to use

- Interactive cards that open a record — use Card variant="interactive".
- Long prose or lists — StatCard is for one number.
- Primary page actions — use Button, not StatCardAction.

## Keyboard

- The metric card itself is not a focus stop. Tab reaches StatCardAction when present; Enter or Space activates its button, and Enter follows its link.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `ReactNode` |  | Metric label (e.g. “Pipeline”). |
| `value` (required) | `ReactNode` |  | The number or short value — use tabular numerals via the default styles. |
| `action` | `ReactNode` |  | Optional drill-down control pinned to the bottom of the card — typically a `StatCardAction` (“View invoices”). Cards in a grid stretch to equal height so every action sits on the same baseline. For a whole-card open target, use `Card variant="interactive"`. |
| `detail` | `ReactNode` |  | Optional context under the value (period, unit, delta). Always above the action. |
| `icon` | `ComponentType<{ className?: string; "aria-hidden"?: boolean; }>` |  | Optional leading icon next to the label. |
| `valueClassName` | `string` |  | Extra classes on the value (e.g. `text-success`). |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Metrics row

Shows metrics row with StatCard. Use it for pageSummary metrics, dashboard KPI strips, report headlines.

Usage fragment · Supply the application values shown below.

```tsx
<StatCard label="Pipeline" value="$128k" detail="12 open" />
<StatCard label="Won (MTD)" value="$42k" detail="+8%" valueClassName="text-success" />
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
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--radius-card` — Cards and panels. (0.5rem)
- `--shadow-card` — Card elevation. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark none)

## Related

- [Card](/design/components/card.md)
- [PageSummary](/design/components/page-summary.md)
- [Badge](/design/components/badge.md)
- [Button](/design/components/button.md)
- [StatCardAction](/design/components/stat-card-action.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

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
      "description": "The number or short value — use tabular numerals via the default styles."
    },
    "detail": {
      "x-kit": "node",
      "description": "Optional context under the value (period, unit, delta). Always above the action."
    },
    "action": {
      "x-kit": "node",
      "description": "Optional drill-down control pinned to the bottom of the card — typically a\n`StatCardAction` (“View invoices”). Cards in a grid stretch to equal height\nso every action sits on the same baseline. For a whole-card open target,\nuse `Card variant=\"interactive\"`."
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
  "x-kit-aria": true,
  "required": [
    "label",
    "value"
  ],
  "definitions": {
    "shared1": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
    }
  }
}
```

## Candidates

- `stat-card/metrics-row#pipeline` — Shows metrics row with StatCard. Use it for pageSummary metrics, dashboard KPI strips, report headlines.
- `stat-card/metrics-row#won-mtd` — Shows metrics row with StatCard. Use it for pageSummary metrics, dashboard KPI strips, report headlines.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `icon.propTypes` — any has no JSON value contract.
- `icon.contextType` — Function/render prop requires application code; it is not a literal or binding.
- `icon.getDerivedStateFromProps` — Function/render prop requires application code; it is not a literal or binding.
- `icon.getDerivedStateFromError` — Function/render prop requires application code; it is not a literal or binding.
- `icon` — Function/render prop requires application code; it is not a literal or binding.

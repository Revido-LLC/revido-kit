# StatCard

> Labelled metric on a Card — pipeline totals, forecast, overdue counts.

- Status: **stable**
- Category: Data display
- Import: `import { StatCard } from "@revido-llc/kit";`
- Live docs: /design/components/stat-card

A single labelled metric on a Card surface — pipeline totals, forecast,
overdue counts. Use in a `PageSummary` row or a metrics strip; not for
interactive cards (use `Card variant="interactive"`).

## When to use

- PageSummary metrics, dashboard KPI strips, report headlines.

## When not to use

- Interactive cards that open a record — use Card variant="interactive".
- Long prose or lists — StatCard is for one number.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `ReactNode` |  | Metric label (e.g. “Pipeline”). |
| `value` (required) | `ReactNode` |  | The number or short value — use tabular numerals via the default styles. |
| `detail` | `ReactNode` |  | Optional context under the value (period, unit, delta). |
| `icon` | `ComponentType<{ className?: string; "aria-hidden"?: boolean; }>` |  | Optional leading icon next to the label. |
| `valueClassName` | `string` |  | Extra classes on the value (e.g. `text-success`). |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  |  |

## Examples

### Metrics row

```tsx
<StatCard label="Pipeline" value="$128k" detail="12 open" />
<StatCard label="Won (MTD)" value="$42k" detail="+8%" valueClassName="text-success" />
```

## Tokens

- `--card` — shadcn alias of background-raised for Card. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--radius-card` — Cards and panels. (0.5rem)
- `--shadow-card` — Card elevation. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark none)

## Related

- [Card](/design/components/card.md)
- PageSummary (not in the Kit yet)
- [Badge](/design/components/badge.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `label`, `value`, `detail`, `children`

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
      "description": "Optional context under the value (period, unit, delta)."
    },
    "icon": {
      "anyOf": [
        {
          "$ref": "#/definitions/shared1"
        },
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
      "type": "string"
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

- `stat-card/metrics-row#pipeline` — Metrics row
- `stat-card/metrics-row#won-mtd` — Metrics row

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `icon` — Function/render prop requires application code; it is not a literal or binding.
- `icon.propTypes` — any has no JSON value contract.
- `icon.contextType` — Function/render prop requires application code; it is not a literal or binding.
- `icon.getDerivedStateFromProps` — Function/render prop requires application code; it is not a literal or binding.
- `icon.getDerivedStateFromError` — Function/render prop requires application code; it is not a literal or binding.

# Breakdown

> How a number is produced: labelled lines with + − × ÷ operators, optional source details and a result under a rule.

- Status: **beta**
- Category: Data display
- Import: `import { Breakdown } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/breakdown

How a number is produced: labelled calculation lines with optional + − × ÷
operators, quiet source details, subtotal rules and a result under a rule.
Operators are spoken as words ("minus 110", "equals −18").
Use DataTable with a footer for many comparable rows, PropertyGrid for record
properties and StatGroup for unrelated metrics.

## When to use

- Totals that people must be able to check: invoices, proposals, statements.
- Explaining a computed figure step by step.

## When not to use

- Many comparable rows — use DataTable with a footer.
- Record properties — use PropertyGrid.
- Unrelated headline metrics — use StatGroup.

## Keyboard

- The calculation is read in document order and adds no focus stop; embedded controls retain their own keyboard behavior.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` (required) | `string` |  | Names the calculation for assistive technology (on the group that wraps the list). |
| `lines` (required) | `readonly BreakdownLine[]` |  | Lines rendered by the breakdown; provide them when configuring its content. |
| `density` | `"default" \| "compact"` | `"default"` | Row spacing for the breakdown; use compact in dense lists and default or comfortable where space allows. |
| `operatorLabels` | `Partial<Record<BreakdownOperator \| "result", string>>` | `{ plus: "plus", minus: "minus", times: "times", divide: "divided by", result: "equals" }` | Spoken operator words. |
| `result` | `Omit<BreakdownLine, "operator" \| "level">` |  | The result, under a rule, in semibold; spoken with "equals". |
| `subtotalAfter` | `readonly string[]` |  | Intermediate results: line ids after which a hairline subtotal rule is drawn. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Operators and result

Shows operators and result with Breakdown. Use it for totals that people must be able to check: invoices, proposals, statements.

Usage fragment · Supply the application values shown below.

```tsx
<Breakdown aria-label="Calculation" lines={[{ id: "a", label: "Delivered", value: <Amount value={92} /> }, { id: "b", label: "Goal", operator: "minus", value: <Amount value={110} /> }]} result={{ id: "r", label: "Balance", value: <Amount value={-18} signDisplay="exceptZero" tone="sign" /> }} />
```

### Multiplication chain with subtotals

Shows multiplication chain with subtotals with Breakdown. Use it for totals that people must be able to check: invoices, proposals, statements.

Usage fragment · Supply the application values shown below.

```tsx
<Breakdown aria-label="Payment" subtotalAfter={["rate"]} lines={lines} result={result} />
```

### Nested and muted lines

Shows nested and muted lines with Breakdown. Use it for totals that people must be able to check: invoices, proposals, statements.

Usage fragment · Supply the application values shown below.

```tsx
<Breakdown aria-label="Working days" lines={[{ id: "off", label: "Days off", operator: "minus", level: 1, value: <Amount value={2} /> }, { id: "room", label: "Cap room", muted: true, value: <Amount value={60} unit="pts" /> }]} />
```

### Compact

Shows compact with Breakdown. Use it for totals that people must be able to check: invoices, proposals, statements.

Usage fragment · Supply the application values shown below.

```tsx
<Breakdown aria-label="Order total" density="compact" lines={lines} result={result} />
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))

## Related

- [Amount](https://kit.revido.co/components/amount.md)
- [DataTable](https://kit.revido.co/components/data-table.md)
- [PropertyGrid](https://kit.revido.co/components/property-grid.md)
- [StatGroup](https://kit.revido.co/components/stat-group.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "lines": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Stable key; must be unique across lines and the result."
          },
          "label": {
            "x-kit": "node"
          },
          "value": {
            "x-kit": "node",
            "description": "Usually an <Amount />; right-aligned with tabular numerals."
          },
          "operator": {
            "type": "string",
            "enum": [
              "plus",
              "minus",
              "times",
              "divide"
            ],
            "description": "Shown before the value as + − × ÷ and spoken as a word. Omit for a starting value."
          },
          "detail": {
            "$ref": "#/definitions/shared1"
          },
          "level": {
            "type": "number",
            "enum": [
              0,
              1
            ],
            "description": "One level of nesting for sub-steps (e.g. days off under working days)."
          },
          "muted": {
            "$ref": "#/definitions/shared2"
          }
        },
        "required": [
          "id",
          "label",
          "value"
        ],
        "additionalProperties": false
      },
      "description": "Lines rendered by the breakdown; provide them when configuring its content."
    },
    "result": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "Stable key; must be unique across lines and the result."
        },
        "label": {
          "x-kit": "node"
        },
        "value": {
          "x-kit": "node",
          "description": "Usually an <Amount />; right-aligned with tabular numerals."
        },
        "detail": {
          "$ref": "#/definitions/shared1"
        },
        "muted": {
          "$ref": "#/definitions/shared2"
        }
      },
      "required": [
        "id",
        "label",
        "value"
      ],
      "additionalProperties": false,
      "description": "The result, under a rule, in semibold; spoken with \"equals\"."
    },
    "subtotalAfter": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Intermediate results: line ids after which a hairline subtotal rule is drawn."
    },
    "density": {
      "type": "string",
      "enum": [
        "default",
        "compact"
      ],
      "description": "Row spacing for the breakdown; use compact in dense lists and default or comfortable where space allows.",
      "default": "default"
    },
    "operatorLabels": {
      "type": "object",
      "properties": {
        "divide": {
          "type": "string"
        },
        "minus": {
          "type": "string"
        },
        "plus": {
          "type": "string"
        },
        "result": {
          "type": "string"
        },
        "times": {
          "type": "string"
        }
      },
      "additionalProperties": false,
      "description": "Spoken operator words.",
      "default": {
        "plus": "plus",
        "minus": "minus",
        "times": "times",
        "divide": "divided by",
        "result": "equals"
      }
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
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "lines",
    "aria-label"
  ],
  "definitions": {
    "shared1": {
      "x-kit": "node",
      "description": "Quiet second line: formula, source or explanation; may contain links."
    },
    "shared2": {
      "type": "boolean",
      "description": "Muted line that does not change the result (context such as \"Cap room: 60\")."
    }
  }
}
```

## Candidates

- `breakdown/operators-and-result` — Shows operators and result with Breakdown. Use it for totals that people must be able to check: invoices, proposals, statements. (documented: Prop lines is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

# StatGroup

> Equal compact metric tiles on one surface, with values above labels and source hints.

- Status: **stable**
- Category: Data display
- Import: `import { StatGroup } from "@revido-llc/kit";`
- Live docs: /design/components/stat-group

Compact metrics for a rail or record summary: values first, labels below,
with hairline dividers on one surface. Null values show an em dash.
Use StatCard for dashboard headlines; use PropertyGrid for prose properties.

## When to use

- Record rails and compact tracking summaries with two or three related numbers.

## When not to use

- Dashboard headlines — use StatCard.
- Prose properties — use PropertyGrid.

## Keyboard

- Tab — focus a metric and show its source hint
- Enter / Space — toggle the hint
- Escape — dismiss the hint

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `readonly StatGroupItem[]` |  |  |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  |  |

## Examples

### Tracking strip

```tsx
<StatGroup items={[{ label: "Estimate", value: "4–7 SP", hint: "Sum of task estimates." }, { label: "Recorded", value: "3 SP" }, { label: "Completed", value: "2 SP" }]} />
```

### Empty and editable

```tsx
<StatGroup items={[{ label: "Estimate", value: null }, { label: "Recorded", value: <Button variant="ghost" size="xs" onPress={editActual}>0 SP</Button> }]} />
```

### Tracking rail states

A local fixture for pointer and keyboard checks; edits only affect this example.

```tsx
<StatGroup items={[{ label: "Estimate", value: "4–7 SP", hint: "Sum of task estimates." }, { label: "Recorded", value: "7 SP" }, { label: "Completed", value: "7 SP" }]} />
```

### Narrow rail

Long values and labels stay on one line; focus a tile to read the full value.

```tsx
<StatGroup items={[{ label: "Estimate", value: "120–180 SP" }, { label: "Recorded", value: "123.75 SP" }, { label: "Completed", value: "99.25 SP" }]} />
```

## Tokens

- `--background-canvas` — App shell behind the inset panel: sidebar and outer frame. (oklch(0.964 0.0027 75) / dark oklch(0.145 0.0046 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground` — Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--radius-card` — Cards and panels. (0.5rem)

## Related

- [StatCard](/design/components/stat-card.md)
- [Meter](/design/components/meter.md)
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
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string"
          },
          "value": {
            "x-kit": "node"
          },
          "unit": {
            "type": "string",
            "description": "Quiet measurement unit beside a known value; omitted when the value is missing."
          },
          "hint": {
            "type": "string",
            "description": "Explain the metric's source or how it can be changed."
          },
          "valueText": {
            "type": "string",
            "description": "Full readable value for truncated custom content (for example \"4–7 SP\")."
          }
        },
        "required": [
          "label",
          "value"
        ],
        "additionalProperties": false
      }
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
    "items"
  ]
}
```

## Candidates

- `stat-group/tracking-strip` — Tracking strip
- `stat-group/tracking-rail-states` — A local fixture for pointer and keyboard checks; edits only affect this example.
- `stat-group/narrow-rail` — Long values and labels stay on one line; focus a tile to read the full value.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

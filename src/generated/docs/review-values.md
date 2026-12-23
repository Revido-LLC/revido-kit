# ReviewValues

> Consumer-formatted values.

- Status: **beta**
- Category: Data display
- Import: `import { ReviewValues } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/review-values

Consumer-formatted values. No arithmetic, parsing, currencies or approval logic live here.

## When to use

- Use ReviewValues in ReviewRow.

## When not to use

- Use ReviewRow for the full pattern.

## Keyboard

- Tab follows context, summary and review controls in reading order

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `readonly { label: string; value: string; emphasis?: boolean \| undefined; }[]` |  | Items rendered by the review values; provide them when configuring its content. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [ReviewRow](https://kit.revido.co/components/review-row.md) for the complete composition.

## Examples

### ReviewValues part

Shows ReviewValues in the ReviewRow pattern. Use it when composing that part of ReviewRow.

Usage fragment · Supply the application values shown below.

```tsx
<ReviewValues items={[{ label: "Status", value: "Ready" }]} />
```

## Tokens

- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))

## Related

- [MessagePreview](https://kit.revido.co/components/message-preview.md)
- [ListRowButton](https://kit.revido.co/components/list-row-button.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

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
            "type": "string"
          },
          "emphasis": {
            "type": "boolean"
          }
        },
        "required": [
          "label",
          "value"
        ],
        "additionalProperties": false
      },
      "description": "Items rendered by the review values; provide them when configuring its content."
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
    "items"
  ]
}
```

## Candidates

- `review-values/wide-and-narrow` — Shows wide and narrow with ReviewRow. Use it for review a prepared action alongside its source and values. (documented: Prop context is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

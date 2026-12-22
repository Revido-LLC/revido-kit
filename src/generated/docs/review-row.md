# ReviewRow

> Source, prepared content and explicit action aligned in a responsive review row.

- Status: **beta**
- Category: Data display
- Import: `import { ReviewRow, ReviewValues, ReviewSummaryButton } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/review-row

Review a prepared action beside its source. Container width, not device width, determines the layout.

## When to use

- Review a prepared action alongside its source and values

## When not to use

- A plain record list: use ListRowButton

## Keyboard

- Tab follows context, summary and review controls in reading order

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `context` (required) | `ReactNode` |  | Context column of review row; provide it when reviewers need the source of a change. |
| `review` | `ReactNode` |  | Review content shown by review row; provide it for the proposed change being inspected. |
| `selected` | `boolean` |  | Whether review row represents the current selection; set it from selection state. |
| `summary` | `ReactNode` |  | Summary data rendered by review row; provide it when the record has been loaded. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Wide and narrow

Shows wide and narrow with ReviewRow. Use it for review a prepared action alongside its source and values.

Usage fragment · Supply the application values shown below.

```tsx
<ReviewRow context={source} summary={preparedContent} review={explicitAction} />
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

- Slots: `context`, `summary`, `review`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "context": {
      "x-kit": "node",
      "description": "Context column of review row; provide it when reviewers need the source of a change."
    },
    "summary": {
      "x-kit": "node",
      "description": "Summary data rendered by review row; provide it when the record has been loaded."
    },
    "review": {
      "x-kit": "node",
      "description": "Review content shown by review row; provide it for the proposed change being inspected."
    },
    "selected": {
      "type": "boolean",
      "description": "Whether review row represents the current selection; set it from selection state."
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
    "context"
  ]
}
```

## Candidates

- `review-row/wide-and-narrow` — Shows wide and narrow with ReviewRow. Use it for review a prepared action alongside its source and values. (documented: Prop context is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

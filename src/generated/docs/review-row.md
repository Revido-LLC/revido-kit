# ReviewRow

> Source, prepared content and explicit action aligned in a responsive review row.

- Status: **beta**
- Category: Data display
- Import: `import { ReviewRow, ReviewValues, ReviewSummaryButton } from "@revido-llc/kit";`
- Live docs: /design/components/review-row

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
| `context` (required) | `ReactNode` |  |  |
| `review` | `ReactNode` |  |  |
| `selected` | `boolean` |  |  |
| `summary` | `ReactNode` |  |  |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |

## Examples

### Wide and narrow

```tsx
<ReviewRow context={source} summary={preparedContent} review={explicitAction} />
```

## Tokens

- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--background` — Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))

## Related

- [MessagePreview](/design/components/message-preview.md)
- [ListRowButton](/design/components/list-row-button.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `context`, `summary`, `review`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "context": {
      "x-kit": "node"
    },
    "summary": {
      "x-kit": "node"
    },
    "review": {
      "x-kit": "node"
    },
    "selected": {
      "type": "boolean"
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
  "x-kit-aria": true,
  "required": [
    "context"
  ]
}
```

## Candidates

- `review-row/wide-and-narrow` — Wide and narrow (documented: Prop context is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

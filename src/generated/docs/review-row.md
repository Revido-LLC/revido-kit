# ReviewRow

> Source, prepared content and explicit action aligned in a responsive review row.

- Status: **beta**
- Category: Data display
- Import: `import { ReviewRow, ReviewValues, ReviewSummaryButton } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/review-row

Review a prepared action beside its source. Container width, not device width, determines the layout. In a list the rows are divided by a line; `framed` is for one on its own.

## When to use

- Review a prepared action alongside its source and values

## When not to use

- A plain record list: use ListRowButton

## Keyboard

- Tab follows context, summary and review controls in reading order

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `context` (required) | `ReactNode` |  | What is reviewed, with its source. |
| `framed` | `boolean` |  | Draws the line, corners and shadow of a Card around it, for a row that stands on its own. Leave it off in a list, where the rows share one frame. |
| `review` | `ReactNode` |  | Review content shown by review row; provide it for the proposed change being inspected. |
| `selected` | `boolean` |  | Marks the current row. |
| `summary` | `ReactNode` |  | Facts beside it, such as extracted values. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { ReviewRow, ReviewSummaryButton, ReviewValues } from "@revido/kit";

export function Example() {
  return (
    <ReviewRow context="Update the address" summary={<ReviewSummaryButton>New office address</ReviewSummaryButton>}>
      <ReviewValues items={[{ label: "Street", value: "Station Road 12" }, { label: "City", value: "Utrecht" }]} />
    </ReviewRow>
  );
}
```

## Examples

### Wide and narrow

Shows wide and narrow with ReviewRow. Use it for review a prepared action alongside its source and values.

Usage fragment · Supply the application values shown below.

```tsx
<ReviewRow framed context={source} summary={preparedContent} review={explicitAction} />
```

### Rows in a list

Rows that share the frame of a Card have a line between them and no frame of their own.

Usage fragment · Supply the application values shown below.

```tsx
<Card padding="none">
  <ReviewRow selected context={request} summary={reply} review={sendReply} />
  <ReviewRow context={change} summary={order} review={confirmOrder} />
</Card>
```

## Tokens

- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))

## Related

- [MessagePreview](https://kit.revido.co/components/message-preview.md)
- [ListRowButton](https://kit.revido.co/components/list-row-button.md)

## Agent readiness

- Readiness: **composable**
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
      "description": "What is reviewed, with its source."
    },
    "summary": {
      "x-kit": "node",
      "description": "Facts beside it, such as extracted values."
    },
    "review": {
      "x-kit": "node",
      "description": "Review content shown by review row; provide it for the proposed change being inspected."
    },
    "selected": {
      "type": "boolean",
      "description": "Marks the current row."
    },
    "framed": {
      "type": "boolean",
      "description": "Draws the line, corners and shadow of a Card around it, for a row that stands on its own. Leave it off in a list, where the rows share one frame."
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
    "context"
  ]
}
```

## Candidates

- `review-row/sample` — A short, complete ReviewRow.
- `review-row/rows-in-a-list` — Rows that share the frame of a Card have a line between them and no frame of their own.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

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
| `items` (required) | `readonly { label: string; value: string; emphasis?: boolean \| undefined; }[]` |  | The labelled values, in order. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { ReviewValues, ReviewRow, ReviewSummaryButton } from "@revido/kit";

export function Example() {
  return (
    <ReviewRow context="Update the address" summary={<ReviewSummaryButton>New office address</ReviewSummaryButton>}>
      <ReviewValues items={[{ label: "Street", value: "Station Road 12" }, { label: "City", value: "Utrecht" }]} />
    </ReviewRow>
  );
}
```

See [ReviewRow](https://kit.revido.co/components/review-row.md) for the complete composition.

## Examples

### ReviewValues part

Shows ReviewValues in the ReviewRow pattern. Use it when composing that part of ReviewRow.

Usage fragment · Supply the application values shown below.

```tsx
<ReviewRow context="Update the address" summary={<ReviewSummaryButton>New office address</ReviewSummaryButton>}>
  <ReviewValues items={[{ label: "Street", value: "Station Road 12" }, { label: "City", value: "Utrecht" }]} />
</ReviewRow>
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
      "description": "The labelled values, in order."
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
    "items"
  ]
}
```

## Candidates

- `review-values/sample` — A short, complete ReviewValues.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

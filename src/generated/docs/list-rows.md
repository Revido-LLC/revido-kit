# ListRows

> The column around `ListRowButton`s and `RecordRow`s in a `Card`, a pane or a drawer.

- Status: **beta**
- Category: Navigation
- Import: `import { ListRows } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/list-rows

The column around `ListRowButton`s and `RecordRow`s in a `Card`, a pane or a drawer. It owns the space beside and between the
rows, so the fill of a selected row never touches the line around the list, and the text starts on the edge of the
`CardHeader`. Give it `role="group"` and a label when no heading names the list. For `ListRow`s, use `ListView` with `inset`.

## When to use

- Use ListRows in ListRowButton.

## When not to use

- Use ListRowButton for the full pattern.

## Keyboard

- Tab focuses the opener
- Enter or Space opens the item

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The `ListRowButton`s or `RecordRow`s, in the order they are shown. |
| `inset` | `ListInset` | `"inside"` | Where the space around the rows goes. `inside` (default): for a `Card` without padding, a pane or a drawer. `outside`: in a padded `Card` or `CardContent`; the text of the rows stays on the edge of the title and the fill reaches 12px past it. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { ListRows, ListRowButton } from "@revido/kit";

export function Example() {
  return (
    <ListRows>
      <ListRowButton title="Website redesign" description="Waiting for review" meta="Today" />
      <ListRowButton title="Price list" description="Updated by Alex" meta="Monday" />
    </ListRows>
  );
}
```

See [ListRowButton](https://kit.revido.co/components/list-row-button.md) for the complete composition.

## Examples

### List in a card

Shows ListRows in the ListRowButton pattern. Use it when composing that part of ListRowButton.

Usage fragment · Supply the application values shown below.

```tsx
<Card>
  <ListRows role="group" aria-label="Messages">
    <ListRowButton title="Customer enquiry" description={excerpt} meta={time} selected />
    <ListRowButton title="Welcome reply" description="A team template" />
  </ListRows>
</Card>
```

## Tokens

- `--background-selected` — Selected rows and items. Accent-tinted, translucent. (oklch(0.548 0.205 269.41 / 12%) / dark oklch(0.548 0.205 269.41 / 22%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- [Button](https://kit.revido.co/components/button.md)
- [MessagePreview](https://kit.revido.co/components/message-preview.md)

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
    "children": {
      "x-kit": "node",
      "description": "The `ListRowButton`s or `RecordRow`s, in the order they are shown."
    },
    "inset": {
      "type": "string",
      "enum": [
        "inside",
        "outside"
      ],
      "description": "Where the space around the rows goes. `inside` (default): for a `Card` without padding, a pane or a drawer. `outside`: in a\npadded `Card` or `CardContent`; the text of the rows stays on the edge of the title and the fill reaches 12px past it.",
      "default": "inside"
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
    "children"
  ]
}
```

## Candidates

- `list-rows/sample` — A short, complete ListRows.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

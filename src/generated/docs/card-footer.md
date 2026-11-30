# CardFooter

> Bottom row of a Card: an `ActionRow` (actions right-aligned, primary action last; direct Buttons are
reordered and a wrong source order warns in development).

- Status: **stable**
- Category: Layout
- Import: `import { CardFooter } from "@revido/kit";`
- Live docs: /design/components/card-footer

Bottom row of a Card: an `ActionRow` (actions right-aligned, primary action last; direct Buttons are
reordered and a wrong source order warns in development). Pass `helper` for hint text at the start.
Owns its bottom edge (`pb-6`); with a top border (`border-t`) it also gets
`pt-6` so the actions are centred between the rule and the card edge.
It never stacks (`stack="never"`): a Card may be shrink-to-fit, so it must not depend on its parent's width.

## When to use

- Use CardFooter in Card.

## When not to use

- Use Card for the full pattern.

## Keyboard

- Card is a non-focusable surface. When interactive, place a real link or button inside; Tab reaches it and Enter or Space activates it.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `helper` | `ReactNode` |  | Leading helper text at the inline start: a hint, a validation message or "Saved 2 minutes ago". It takes the free space and wraps above the actions when there is no room. |
| `stack` | `ActionRowStack` | `"auto"` | `auto` (default): below 20rem of container width the actions stack full width, in source order (primary last, at the bottom). `never` keeps one wrapping end-aligned row and adds no query container, so the row never depends on its parent's width (use it in shrink-to-fit parents). |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Card](/design/components/card.md) for the complete composition.

## Examples

### Client billing card

Shows CardFooter in the Card pattern. Use it when composing that part of Card.

Usage fragment · Supply the application values shown below.

```tsx
<CardFooter helper="Last invoice sent 12 Nov">
  <Button variant="outline">Open Xero</Button>
  <Button>Create invoice</Button>
</CardFooter>
```

## Tokens

- `--card` — Role: raised surface tier; alias of background-raised. shadcn alias of background-raised for Card. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--card-foreground` — Role: primary text on the raised card tier. Text on cards. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--border-strong` — Emphasised borders: hovered inputs, split views. (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 14%))
- `--shadow-card` — Card elevation. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark none)
- `--radius-card` — Cards and panels. (0.5rem)

## Related

- [Separator](/design/components/separator.md)
- [Skeleton](/design/components/skeleton.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `helper`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "helper": {
      "x-kit": "node",
      "description": "Leading helper text at the inline start: a hint, a validation message or \"Saved 2 minutes ago\".\nIt takes the free space and wraps above the actions when there is no room."
    },
    "stack": {
      "type": "string",
      "enum": [
        "auto",
        "never"
      ],
      "description": "`auto` (default): below 20rem of container width the actions stack full width, in source order\n(primary last, at the bottom). `never` keeps one wrapping end-aligned row and adds no query\ncontainer, so the row never depends on its parent's width (use it in shrink-to-fit parents).",
      "default": "auto"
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
  "x-kit-aria": true
}
```

## Candidates

- `card-footer/settings-section` — Header, form body and a footer action row. Footer actions sit 24px below the body and 24px above the card edge; with `border-t` the footer gets 24px above the actions too.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

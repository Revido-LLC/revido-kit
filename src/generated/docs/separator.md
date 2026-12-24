# Separator

> A 1px legible rule between groups of content, horizontal or vertical.

- Status: **beta**
- Category: Layout
- Import: `import { Separator } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/separator

A 1px quiet-but-legible rule (`border-strong`) between groups of content (React Aria Separator:
`<hr>` horizontally, `role="separator"` vertically).

Use it inside a surface (between card sections, toolbar groups, menu
sections). Don't use it for page structure or to box content — spacing and
surfaces do that.

## When to use

- Between sections inside a card, panel or menu.
- Between toolbar groups (vertical).

## When not to use

- Page-level structure — use spacing and surfaces.
- Around every list row — rows have their own dividers.

## Keyboard

- The separator adds no focus stop or keyboard action.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` | `'react-aria-Separator'` | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `elementType` | `string` |  | The HTML element type that will be used to render the separator. |
| `orientation` | `Orientation` | `'horizontal'` | The orientation of the separator. |
| `render` | `DOMRenderFunction<"div" \| "hr", undefined>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |

## Examples

### Horizontal

Shows horizontal with Separator. Use it for between sections inside a card, panel or menu.

Usage fragment · Supply the application values shown below.

```tsx
<Separator />
```

### Vertical in a toolbar

Shows vertical in a toolbar with Separator. Use it for between sections inside a card, panel or menu.

Usage fragment · Supply the application values shown below.

```tsx
<Separator orientation="vertical" />
```

## Tokens

- `--border-strong` — Emphasised separators: hovered cards, split views. (oklch(0.13 0.0044 75 / 26%) / dark oklch(1 0 75 / 24%))

## Related

- [Card](https://kit.revido.co/components/card.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape.",
      "default": "react-aria-Separator"
    },
    "orientation": {
      "type": "string",
      "enum": [
        "horizontal",
        "vertical"
      ],
      "description": "The orientation of the separator.",
      "default": "horizontal"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `separator/horizontal` — Shows horizontal with Separator. Use it for between sections inside a card, panel or menu.
- `separator/vertical-in-a-toolbar` — Shows vertical in a toolbar with Separator. Use it for between sections inside a card, panel or menu.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

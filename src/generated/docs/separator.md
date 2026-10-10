# Separator

> A 1px subtle rule between groups of content, horizontal or vertical.

- Status: **beta**
- Category: Layout
- Import: `import { Separator } from "@revido-llc/kit";`
- Live docs: /design/components/separator

A 1px subtle rule between groups of content (React Aria Separator:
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

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` | `'react-aria-Separator'` | The CSS [className](https://developer.mozilla.org/en-US/docs/Web/API/Element/className) for the element. |
| `elementType` | `string` |  | The HTML element type that will be used to render the separator. |
| `orientation` | `Orientation` | `'horizontal'` | The orientation of the separator. |
| `render` | `DOMRenderFunction<"div" \| "hr", undefined>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |

## Examples

### Horizontal

```tsx
<Separator />
```

### Vertical in a toolbar

```tsx
<Separator orientation="vertical" />
```

## Tokens

- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))

## Related

- [Card](/design/components/card.md)

# PeekDescription

> PeekDescription is a part of Peek.

- Status: **stable**
- Category: Overlays
- Import: `import { PeekDescription } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/peek-description

## When to use

- Use PeekDescription in Peek.

## When not to use

- Use Peek for the full pattern.

## Keyboard

- Enter — expand / collapse to full width (focus inside)
- Escape — close when focus is inside; focus returns to the opener
- Tab / Shift+Tab — stay in the peek and the visible page; from the last control Tab returns to the opener (wraps inside a full-width peek)
- ← / → on resize handle — nudge width (the handle is not a tab stop when the peek is full width)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Peek](https://kit.revido.co/components/peek.md) for the complete composition.

## Examples

### Literal anatomy

Shows PeekDescription in the Peek pattern. Use it when composing that part of Peek.

Usage fragment · Supply the application values shown below.

```tsx
<Peek defaultOpen={false}><PeekHeader><PeekTitle>Draft</PeekTitle><PeekDescription>Inspect this draft.</PeekDescription></PeekHeader><PeekBody>Ready for review.</PeekBody><PeekFooter><PeekClose>Close</PeekClose></PeekFooter></Peek>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--shadow-dialog` — Dialogs, sheets and the peek panel. (0 4px 8px 0px oklch(0.25 0.02 75 / 6%), 0 24px 48px -8px oklch(0.25 0.02 75 / 20%) / dark 0 0 0 1px oklch(1 0 0 / 7%), 0 24px 48px -8px oklch(0 0 0 / 60%))
- `z-modal`
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `rounded-card`

## Related

- [Sheet](https://kit.revido.co/components/sheet.md)
- [ListView](https://kit.revido.co/components/list-view.md)
- [EditableTitle](https://kit.revido.co/components/editable-title.md)
- [Dialog](https://kit.revido.co/components/dialog.md)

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

- `peek-description/literal-anatomy` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

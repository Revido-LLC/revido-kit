# PeekTitle

> PeekTitle is a part of Peek.

- Status: **stable**
- Category: Overlays
- Import: `import { PeekTitle } from "@revido/kit";`
- Live docs: /design/components/peek-title

## When to use

- Use PeekTitle in Peek.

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
| `className` | `string` | `'react-aria-Heading'` | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `level` | `number` | `3` | The heading level. |
| `render` | `DOMRenderFunction<"h1", undefined>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `children` | `ReactNode` |  |  |

See [Peek](/design/components/peek.md) for the complete composition.

## Examples

### Dismiss on an outside press

Shows PeekTitle in the Peek pattern. Use it when composing that part of Peek.

Usage fragment · Supply the application values shown below.

```tsx
<DataTable aria-label="Invoices" data={invoices} columns={columns} onRowAction={(row) => setCurrent(row)} />   {/* rows switch the open peek */}
<Peek isOpen={current !== null} onOpenChange={(open) => { if (!open) setCurrent(null); }} aria-label="Invoice"
  // Dirty form? Keep it open (or ask "Discard changes?" yourself, then close):
  onInteractOutside={(event) => { if (form.isDirty) event.preventDefault(); }}
  // dismissOnOutsidePress={false} turns the gesture off entirely.
>
  <PeekHeader><PeekTitle>{current?.number}</PeekTitle><PeekClose /></PeekHeader>
  <PeekBody>…</PeekBody>
</Peek>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--shadow-dialog` — Dialogs, sheets and the peek panel. (0 4px 8px 0px oklch(0.25 0.02 75 / 6%), 0 24px 48px -8px oklch(0.25 0.02 75 / 20%) / dark 0 0 0 1px oklch(1 0 0 / 7%), 0 24px 48px -8px oklch(0 0 0 / 60%))
- `z-modal`
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `rounded-card`

## Related

- [Sheet](/design/components/sheet.md)
- [ListView](/design/components/list-view.md)
- [EditableTitle](/design/components/editable-title.md)
- [Dialog](/design/components/dialog.md)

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
    "id": {
      "type": "string"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape.",
      "default": "react-aria-Heading"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `peek-title/literal-anatomy` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

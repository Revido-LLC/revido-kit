# SheetTitle

> The sheet's accessible name.

- Status: **stable**
- Category: Overlays
- Import: `import { SheetTitle } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/sheet-title

The sheet's accessible name. Same as `DialogTitle`.

## When to use

- Use SheetTitle in Sheet.

## When not to use

- Use Sheet for the full pattern.

## Keyboard

- Escape — close
- Tab — cycle focus (trapped when modal)
- Swipe down on the bottom grabber — request close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` | `'react-aria-Heading'` | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `level` | `number` | `3` | The heading level. |
| `render` | `DOMRenderFunction<"h1", undefined>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `children` | `ReactNode` |  |  |

See [Sheet](https://kit.revido.co/components/sheet.md) for the complete composition.

## Examples

### Decision phone sheet

Shows SheetTitle in the Sheet pattern. Use it when composing that part of Sheet.

Usage fragment · Supply the application values shown below.

```tsx
<Sheet side="bottom" maxHeight="95dvh" onRequestClose={() => !hasUnsavedEdits}>
  <SheetHeader><SheetTitle>Estimate review</SheetTitle></SheetHeader>
  <SheetBody>…</SheetBody>
  <SheetFooter aria-label="Decide">…</SheetFooter>
</Sheet>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--overlay` — Role: modal backdrop tier below dialog panels. Modal backdrop. (oklch(0.13 0.0044 75 / 45%) / dark oklch(0.13 0.0044 75 / 60%))
- `--shadow-dialog` — Dialogs, sheets and the peek panel. (0 4px 8px 0px oklch(0.25 0.02 75 / 6%), 0 24px 48px -8px oklch(0.25 0.02 75 / 20%) / dark 0 0 0 1px oklch(1 0 0 / 7%), 0 24px 48px -8px oklch(0 0 0 / 60%))
- `--drawer-width-sm` — Small drawer. (clamp(340px, 35vw, 500px))
- `--drawer-width-md` — Medium drawer. (clamp(420px, 40vw, 680px))
- `--drawer-width-lg` — Large drawer. (clamp(480px, 45vw, 860px))
- `--drawer-width-xl` — Extra-large drawer. (720px)
- `--drawer-inset` — Gap between a floating drawer (Sheet, Peek) and the viewport edge; follows the app shell inset when one is set, or the theme's frame.inset. (var(--shell-inset, 0.75rem))
- `--drawer-flush` — 0 or 1. 1 lets the drawers at the side (Sheet, Peek, RecordDrawer) go from edge to edge of the screen, without gap, corners and border; 0 floats them. For phones only, set it in a media query. (0)
- `z-overlay`

## Related

- [Dialog](https://kit.revido.co/components/dialog.md)
- [DialogTrigger](https://kit.revido.co/components/dialog-trigger.md)
- [ResizableGroup](https://kit.revido.co/components/resizable-group.md)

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
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape.",
      "default": "react-aria-Heading"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `sheet-title/form-drawer` — Create/edit forms open in a right-side Sheet, not a Dialog: header, scrolling body, footer with cancel on the start and one primary action on the right.
- `sheet-title/sides` — Right is the default; bottom suits mobile-first flows.
- `sheet-title/edit-record` — Shows edit record with Sheet. Use it for record details or edits next to the list the user came from.
- `sheet-title/open-in-the-page` — `inline` draws the sheet where you write it, as high as its place, for docs, previews and tests. It covers nothing.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

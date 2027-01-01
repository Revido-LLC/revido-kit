# DialogTitle

> The dialog's accessible name (16px semibold), at the start of the header.

- Status: **stable**
- Category: Overlays
- Import: `import { DialogTitle } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/dialog-title

The dialog's accessible name (16px semibold), at the start of the header. An Icon or IconTile before the text gets its own space. Required unless `aria-label` is set.

## When to use

- Use DialogTitle in Dialog.

## When not to use

- Use Dialog for the full pattern.

## Keyboard

- Escape — close
- Tab / Shift+Tab — cycle focus inside (trapped)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` | `'react-aria-Heading'` | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `level` | `number` | `3` | The heading level. |
| `render` | `DOMRenderFunction<"h1", undefined>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `children` | `ReactNode` |  |  |

See [Dialog](https://kit.revido.co/components/dialog.md) for the complete composition.

## Examples

### Invoice details

Shows DialogTitle in the Dialog pattern. Use it when composing that part of Dialog.

Usage fragment · Supply the application values shown below.

```tsx
<DialogTrigger>
  <Button variant="outline">View invoice</Button>
  <Dialog>
    <DialogHeader>
      <DialogTitle>Invoice INV-204</DialogTitle>
      <DialogDescription>Sent to Harbor Studio on October 1.</DialogDescription>
    </DialogHeader>
    <DialogBody>Design work, due on October 31.</DialogBody>
    <DialogFooter>
      <DialogClose>Close</DialogClose>
    </DialogFooter>
  </Dialog>
</DialogTrigger>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--overlay` — Role: modal backdrop tier below dialog panels. Modal backdrop. (oklch(0.13 0.0044 75 / 45%) / dark oklch(0.13 0.0044 75 / 60%))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--shadow-dialog` — Dialogs, sheets and the peek panel. (0 4px 8px 0px oklch(0.25 0.02 75 / 6%), 0 24px 48px -8px oklch(0.25 0.02 75 / 20%) / dark 0 0 0 1px oklch(1 0 0 / 7%), 0 24px 48px -8px oklch(0 0 0 / 60%))
- `--radius-dialog` — Dialogs and sheets. (1rem)
- `z-modal`

## Related

- [AlertDialog](https://kit.revido.co/components/alert-dialog.md)
- [Sheet](https://kit.revido.co/components/sheet.md)
- [Popover](https://kit.revido.co/components/popover.md)
- [CommandDialog](https://kit.revido.co/components/command-dialog.md)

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

- `dialog-title/invoice-details` — Compose these parts when people read a record and then return to the page.
- `dialog-title/open-in-the-page` — `inline` draws the dialog where you write it, for docs, previews and tests. It covers nothing and does not take the focus.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

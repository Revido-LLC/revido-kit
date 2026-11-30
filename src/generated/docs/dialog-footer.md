# DialogFooter

> Actions right-aligned; primary action last (rightmost).

- Status: **stable**
- Category: Overlays
- Import: `import { DialogFooter } from "@revido/kit";`
- Live docs: /design/components/dialog-footer

Actions right-aligned; primary action last (rightmost). An `ActionRow`: direct Buttons are reordered so
the primary comes last, `helper` adds hint text at the start, and below 20rem of width the actions stack.

## When to use

- Use DialogFooter in Dialog.

## When not to use

- Use Dialog for the full pattern.

## Keyboard

- Escape — close
- Tab / Shift+Tab — cycle focus inside (trapped)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `helper` | `ReactNode` |  | Leading helper text at the inline start: a hint, a validation message or "Saved 2 minutes ago". It takes the free space and wraps above the actions when there is no room. |
| `stack` | `ActionRowStack` | `"auto"` | `auto` (default): below 20rem of container width the actions stack full width, in source order (primary last, at the bottom). `never` keeps one wrapping end-aligned row and adds no query container, so the row never depends on its parent's width (use it in shrink-to-fit parents). |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Dialog](/design/components/dialog.md) for the complete composition.

## Examples

### Literal anatomy

Shows DialogFooter in the Dialog pattern. Use it when composing that part of Dialog.

Usage fragment · Supply the application values shown below.

```tsx
<DialogTrigger><Button>Open details</Button><Dialog><DialogHeader><DialogTitle>Draft details</DialogTitle><DialogDescription>Review this draft.</DialogDescription></DialogHeader><DialogBody>Ready for review.</DialogBody><DialogFooter><DialogClose>Close</DialogClose></DialogFooter></Dialog></DialogTrigger>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--overlay` — Role: modal backdrop tier below dialog panels. Modal backdrop. (oklch(0.13 0.0044 75 / 45%) / dark oklch(0.13 0.0044 75 / 60%))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--shadow-dialog` — Dialogs, sheets and the peek panel. (0 4px 8px 0px oklch(0.25 0.02 75 / 6%), 0 24px 48px -8px oklch(0.25 0.02 75 / 20%) / dark 0 0 0 1px oklch(1 0 0 / 7%), 0 24px 48px -8px oklch(0 0 0 / 60%))
- `--radius-dialog` — Dialogs and sheets. (0.625rem)
- `z-modal`

## Related

- [AlertDialog](/design/components/alert-dialog.md)
- [Sheet](/design/components/sheet.md)
- [Popover](/design/components/popover.md)
- [CommandDialog](/design/components/command-dialog.md)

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

- `dialog-footer/literal-anatomy` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

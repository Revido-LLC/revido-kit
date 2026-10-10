# Dialog

> Modal dialog for a focused task: 10px radius, dimmed backdrop, zoom/fade in.

- Status: **stable**
- Category: Overlays
- Import: `import { Dialog, DialogTrigger, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter, DialogClose } from "@revido-llc/kit";`
- Live docs: /design/components/dialog

Modal dialog: a focused task or decision that blocks the page until done.
10px radius, popover surface, dimmed backdrop, zoom/fade in (reduced motion:
none). Compose with `DialogHeader`/`DialogTitle`/`DialogDescription`,
`DialogBody` and `DialogFooter`; `DialogClose` closes it.

Put it inside a `DialogTrigger` next to its trigger button, or control it with
`isOpen`/`onOpenChange`. Not for confirmations (use `AlertDialog`), side panels
(use `Sheet`) or light contextual content (use `Popover`).

## When to use

- A short task that must finish (or be cancelled) before returning to the page: create, rename, edit a few fields.
- Content that needs the user's full attention.

## When not to use

- Confirming a destructive action — use AlertDialog.
- Long forms or record details next to a list — use Sheet.
- Light, contextual content anchored to a control — use Popover.

## Keyboard

- Escape — close
- Tab / Shift+Tab — cycle focus inside (trapped)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` |  | Accessible name when the dialog has no `DialogTitle`. |
| `children` | `ReactNode \| ((opts: DialogRenderProps) => ReactNode)` |  |  |
| `className` | `string` |  | Classes for the dialog surface. |
| `defaultOpen` | `boolean` |  |  |
| `isDismissable` | `boolean` | `true` | Close when the backdrop is clicked. Default true. |
| `isKeyboardDismissDisabled` | `boolean` |  | Disable closing with Escape. |
| `isOpen` | `boolean` |  | Controlled open state (only when not inside a `DialogTrigger`). |
| `layer` | `"dialog" \| "confirmation"` | `"dialog"` | Layer tier. `confirmation` sits above other dialogs (AlertDialog uses it). |
| `onOpenChange` | `((isOpen: boolean) => void)` |  |  |
| `overlayClassName` | `string` |  | Classes for the backdrop. |
| `placement` | `"center" \| "top"` | `"center"` | `center` (default) or `top` (15vh from the top — command palettes, search). |
| `role` | `"dialog" \| "alertdialog"` | `"dialog"` | ARIA role. AlertDialog passes `alertdialog`. |
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | `"md"` | Max width: sm 400 · md 520 (default) · lg 640 · xl 800. |

## Examples

### Sizes

sm 400 · md 520 (default) · lg 640 · xl 800.

```tsx
<DialogTrigger>
  <Button variant="outline">Open</Button>
  <Dialog size="lg">…</Dialog>
</DialogTrigger>
```

### Form dialog

Header, body, footer with one primary action on the right.

```tsx
<DialogTrigger>
  <Button>New client</Button>
  <Dialog>
    <DialogHeader>
      <DialogTitle>New client</DialogTitle>
      <DialogDescription>You can add contacts after creating it.</DialogDescription>
    </DialogHeader>
    <DialogBody><TextField label="Name" /></DialogBody>
    <DialogFooter>
      <DialogClose />
      <Button type="submit">Create client</Button>
    </DialogFooter>
  </Dialog>
</DialogTrigger>
```

### Controlled

Open from code (e.g. a shortcut) with isOpen / onOpenChange — no trigger needed.

```tsx
const [open, setOpen] = useState(false);
<Dialog isOpen={open} onOpenChange={setOpen} aria-label="Keyboard shortcuts">…</Dialog>
```

## Tokens

- `--popover` — Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--overlay` — Modal backdrop. (oklch(0.13 0.0044 75 / 45%) / dark oklch(0.13 0.0044 75 / 60%))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--shadow-dialog` — Dialogs, sheets and the peek panel. (0 4px 8px 0px oklch(0.25 0.02 75 / 6%), 0 24px 48px -8px oklch(0.25 0.02 75 / 20%) / dark 0 0 0 1px oklch(1 0 0 / 7%), 0 24px 48px -8px oklch(0 0 0 / 60%))
- `--radius-dialog` — Dialogs and sheets. (0.625rem)
- `z-dialog`

## Related

- [AlertDialog](/design/components/alert-dialog.md)
- [Sheet](/design/components/sheet.md)
- [Popover](/design/components/popover.md)
- CommandDialog (not in the Kit yet)

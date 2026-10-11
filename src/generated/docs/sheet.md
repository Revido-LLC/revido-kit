# Sheet

> Side panel that springs in from an edge; modal by default, non-modal for the peek panel.

- Status: **stable**
- Category: Overlays
- Import: `import { Sheet, SheetHeader, SheetTitle, SheetDescription, SheetBody, SheetFooter, SheetClose } from "@revido-llc/kit";`
- Live docs: /design/components/sheet

Side panel that slides in from an edge with the `panel` spring: record
details, long forms, filters. Composes with `SheetHeader`, `SheetTitle`,
`SheetDescription`, `SheetBody`, `SheetFooter` and `SheetClose`.

Animates with `m` from motion/react — the app must provide `LazyMotion`
(and `MotionConfig reducedMotion="user"`); reduced motion is also honoured
here. Use inside a `DialogTrigger` or control with `isOpen`. Not for short
decisions (use `Dialog`/`AlertDialog`).

## When to use

- Record details or edits next to the list the user came from.
- Create / edit forms (the default home for forms), long forms, filters and settings that need more room than a dialog.

## When not to use

- Short blocking decisions or confirmations — use Dialog / AlertDialog.
- Permanent navigation — use the sidebar.

## Keyboard

- Escape — close
- Tab — cycle focus (trapped when modal)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` |  | Accessible name when the sheet has no `SheetTitle`. |
| `children` | `ReactNode \| ((opts: DialogRenderProps) => ReactNode)` |  |  |
| `className` | `string` |  |  |
| `defaultOpen` | `boolean` |  |  |
| `isDismissable` | `boolean` |  | Close on a click outside (backdrop). Default true when modal, false when not. |
| `isKeyboardDismissDisabled` | `boolean` | `false` | Disable closing with Escape. |
| `isOpen` | `boolean` |  | Controlled open state (only when not inside a `DialogTrigger`). |
| `modal` | `boolean` | `true` | `true` (default): blocks the page with a backdrop and traps focus. `false`: a non-modal panel — the page stays usable, focus is not trapped, Escape inside the panel still closes it. Prefer `Peek` for record peeks (resize + cookie width + Enter expand). |
| `onOpenChange` | `((isOpen: boolean) => void)` |  |  |
| `side` | `"bottom" \| "left" \| "right"` | `"right"` | Edge it slides in from. Default `right`. |
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | `"md"` | Width for left/right sheets, from the `--drawer-width-*` tokens. Default `md`. |

## Examples

### Form drawer

Create/edit forms open in a right-side Sheet, not a Dialog: header, scrolling body, footer with cancel on the left and one primary action on the right.

```tsx
<DialogTrigger>
  <Button>New client</Button>
  <Sheet>
    <SheetHeader>
      <SheetTitle>New client</SheetTitle>
      <SheetDescription>You can add contacts after creating it.</SheetDescription>
    </SheetHeader>
    <SheetBody><TextField label="Name" isRequired /></SheetBody>
    <SheetFooter>
      <SheetClose />
      <Button type="submit">Create client</Button>
    </SheetFooter>
  </Sheet>
</DialogTrigger>
```

### Sides

Right is the default; bottom suits mobile-first flows.

```tsx
<DialogTrigger>
  <Button variant="outline">Filters</Button>
  <Sheet side="left" size="sm">…</Sheet>
</DialogTrigger>
```

### Edit record

```tsx
<DialogTrigger>
  <Button>Edit deal</Button>
  <Sheet size="lg">
    <SheetHeader>
      <SheetTitle>Website redesign</SheetTitle>
      <SheetDescription>Deal · Acme Corp</SheetDescription>
    </SheetHeader>
    <SheetBody>…</SheetBody>
    <SheetFooter>
      <SheetClose />
      <Button>Save changes</Button>
    </SheetFooter>
  </Sheet>
</DialogTrigger>
```

### Non-modal (peek)

modal={false}: no backdrop, the page stays usable; Escape inside closes it.

```tsx
<Sheet modal={false} isOpen={open} onOpenChange={setOpen} aria-label="Peek">…</Sheet>
```

## Tokens

- `--popover` — Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--overlay` — Modal backdrop. (oklch(0.13 0.0044 75 / 45%) / dark oklch(0.13 0.0044 75 / 60%))
- `--shadow-dialog` — Dialogs, sheets and the peek panel. (0 4px 8px 0px oklch(0.25 0.02 75 / 6%), 0 24px 48px -8px oklch(0.25 0.02 75 / 20%) / dark 0 0 0 1px oklch(1 0 0 / 7%), 0 24px 48px -8px oklch(0 0 0 / 60%))
- `--drawer-width-sm` — Small drawer. (clamp(340px, 35vw, 500px))
- `--drawer-width-md` — Medium drawer. (clamp(420px, 40vw, 680px))
- `--drawer-width-lg` — Large drawer. (clamp(480px, 45vw, 860px))
- `--drawer-width-xl` — Extra-large drawer. (720px)
- `z-drawer`

## Related

- [Dialog](/design/components/dialog.md)
- DialogTrigger (not in the Kit yet)
- [ResizableGroup](/design/components/resizable-group.md)

# Dialog

> Modal dialog for a focused task: 10px radius, dimmed backdrop, zoom/fade in.

- Status: **stable**
- Category: Overlays
- Import: `import { Dialog, DialogTrigger, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter, DialogClose } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/dialog

Modal dialog: a focused task or decision that blocks the page until done.
10px radius, popover surface, dimmed backdrop, a short fade and zoom both ways (reduced motion:
none). The page takes clicks again the moment it closes, while the dialog still fades. Compose with `DialogHeader`/`DialogTitle`/`DialogDescription`,
`DialogBody` and `DialogFooter`; `DialogClose` closes it.

Put it inside a `DialogTrigger` next to its trigger button, or control it with
`isOpen`/`onOpenChange`. Not for confirmations (use `AlertDialog`), side panels
(use `Sheet`) or light contextual content (use `Popover`).

## When to use

- A short blocking decision or one-field task that must finish (or be cancelled) before returning to the page: rename, pick an option.
- Content that needs the user's full attention.
- DialogBody uses a column gap for sibling content and owns its inset with padding; nested narrow Pages center themselves.

## When not to use

- Confirming a destructive action — use AlertDialog.
- Create / edit forms and record details next to a list — use a right-side Sheet (see its Form drawer example).
- Light, contextual content anchored to a control — use Popover.

## Keyboard

- Escape — close
- Tab / Shift+Tab — cycle focus inside (trapped)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` |  | Accessible name when the dialog has no `DialogTitle`. |
| `children` | `ReactNode \| ((opts: DialogRenderProps) => ReactNode)` |  | The dialog's parts: header, body and footer. |
| `className` | `string` |  | Classes for the dialog surface. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `defaultOpen` | `boolean` |  | Starts open, when uncontrolled. |
| `finalFocusRef` | `RefObject<HTMLElement>` |  | Element to restore focus to when the surface closes (e.g., if the trigger unmounted). |
| `initialFocusRef` | `RefObject<HTMLElement>` |  | Element to focus when the surface opens instead of the first tabbable element. |
| `inline` | `boolean` | `false` | Draws the dialog open in the page where you write it, for docs, previews and tests. It covers nothing and does not take the focus. Use it without a trigger. `isOpen={false}` hides it, and a close button in it only calls `onOpenChange`. |
| `isDismissable` | `boolean` | `true` | Close when the backdrop is clicked. Default true. |
| `isKeyboardDismissDisabled` | `boolean` |  | Disable closing with Escape. |
| `isOpen` | `boolean` |  | Controlled open state (only when not inside a `DialogTrigger`). |
| `onOpenChange` | `((isOpen: boolean) => void)` |  | Called when it opens or closes. |
| `overlayClassName` | `string` |  | Classes for the backdrop. |
| `placement` | `"center" \| "top"` | `"center"` | `center` (default) or `top` (15vh from the top — command palettes, search). |
| `role` | `"dialog" \| "alertdialog"` | `"dialog"` | ARIA role. AlertDialog passes `alertdialog`. |
| `size` | `"full" \| "lg" \| "md" \| "sm" \| "xl"` | `"md"` | Max width: sm 400 · md 520 (default) · lg 640 · xl 800 · full (viewport minus overlay padding). |

## Examples

### Sizes

sm 400 · md 520 (default) · lg 640 · xl 800 · full (viewport minus overlay padding).

Usage fragment · Supply the application values shown below.

```tsx
<DialogTrigger>
  <Button variant="outline">Open</Button>
  <Dialog size="lg">
    <DialogHeader><DialogTitle>Edit project</DialogTitle></DialogHeader>
    <DialogBody>…</DialogBody>
  </Dialog>
</DialogTrigger>
```

### Controlled

Open from code (e.g. a shortcut) with isOpen / onOpenChange — no trigger needed.

Usage fragment · Supply the application values shown below.

```tsx
const [open, setOpen] = useState(false);
<Dialog isOpen={open} onOpenChange={setOpen} aria-label="Keyboard shortcuts">…</Dialog>
```

### Layered preview

A lightbox stays above the record dialog; closing the preview returns focus to its trigger.

Usage fragment · Supply the application values shown below.

```tsx
<Dialog isOpen={previewOpen} onOpenChange={setPreviewOpen} aria-label="Attachment preview">
  <DialogBody>{image}</DialogBody>
</Dialog>
```

### Invoice details

Compose these parts when people read a record and then return to the page.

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

### Open in the page

`inline` draws the dialog where you write it, for docs, previews and tests. It covers nothing and does not take the focus.

Usage fragment · Supply the application values shown below.

```tsx
<Dialog inline size="sm">
  <DialogHeader>
    <DialogTitle>Archive project?</DialogTitle>
    <DialogDescription>Its tasks stay available in reports.</DialogDescription>
  </DialogHeader>
  <DialogFooter>
    <DialogClose />
    <Button>Archive</Button>
  </DialogFooter>
</Dialog>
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
      "anyOf": [
        {
          "x-kit": "node"
        },
        {
          "x-kit-unsupported": "Function or render prop; needs app code."
        }
      ],
      "description": "The dialog's parts: header, body and footer."
    },
    "size": {
      "type": "string",
      "enum": [
        "full",
        "lg",
        "md",
        "sm",
        "xl"
      ],
      "description": "Max width: sm 400 · md 520 (default) · lg 640 · xl 800 · full (viewport minus overlay padding).",
      "default": "md"
    },
    "placement": {
      "type": "string",
      "enum": [
        "center",
        "top"
      ],
      "description": "`center` (default) or `top` (15vh from the top — command palettes, search).",
      "default": "center"
    },
    "role": {
      "type": "string",
      "enum": [
        "dialog",
        "alertdialog"
      ],
      "description": "ARIA role. AlertDialog passes `alertdialog`.",
      "default": "dialog"
    },
    "isDismissable": {
      "type": "boolean",
      "description": "Close when the backdrop is clicked. Default true.",
      "default": true
    },
    "isKeyboardDismissDisabled": {
      "type": "boolean",
      "description": "Disable closing with Escape."
    },
    "isOpen": {
      "type": "boolean",
      "description": "Controlled open state (only when not inside a `DialogTrigger`)."
    },
    "defaultOpen": {
      "type": "boolean",
      "description": "Starts open, when uncontrolled."
    },
    "initialFocusRef": {
      "x-kit-unsupported": "React refs point to mounted objects; wire them in the app.",
      "description": "Element to focus when the surface opens instead of the first tabbable element."
    },
    "finalFocusRef": {
      "x-kit-unsupported": "React refs point to mounted objects; wire them in the app.",
      "description": "Element to restore focus to when the surface closes (e.g., if the trigger unmounted)."
    },
    "inline": {
      "type": "boolean",
      "description": "Draws the dialog open in the page where you write it, for docs, previews and tests. It covers nothing and does not take\nthe focus. Use it without a trigger. `isOpen={false}` hides it, and a close button in it only calls `onOpenChange`.",
      "default": false
    },
    "className": {
      "type": "string",
      "description": "Classes for the dialog surface. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "overlayClassName": {
      "type": "string",
      "description": "Classes for the backdrop."
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  }
}
```

### Events

```json
[
  {
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `dialog/sizes` — sm 400 · md 520 (default) · lg 640 · xl 800 · full (viewport minus overlay padding).
- `dialog/invoice-details` — Compose these parts when people read a record and then return to the page.
- `dialog/open-in-the-page` — `inline` draws the dialog where you write it, for docs, previews and tests. It covers nothing and does not take the focus.

## Unsupported props

- `children` — Function or render prop; needs app code.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `initialFocusRef` — React refs point to mounted objects; wire them in the app.
- `finalFocusRef` — React refs point to mounted objects; wire them in the app.

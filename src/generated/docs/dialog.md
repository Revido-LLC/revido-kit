# Dialog

> Modal dialog for a focused task: 10px radius, dimmed backdrop, zoom/fade in.

- Status: **stable**
- Category: Overlays
- Import: `import { Dialog, DialogTrigger, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter, DialogClose } from "@revido-llc/kit";`
- Live docs: /design/components/dialog

Modal dialog: a focused task or decision that blocks the page until done.
10px radius, popover surface, dimmed backdrop, zoom/fade in and an instant close (reduced motion:
none). CSS, not a motion spring: React Aria unmounts it the moment it closes,
so the page is never left inert behind an exiting dialog. Compose with `DialogHeader`/`DialogTitle`/`DialogDescription`,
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
| `children` | `ReactNode \| ((opts: DialogRenderProps) => ReactNode)` |  |  |
| `className` | `string` |  | Classes for the dialog surface. Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |
| `defaultOpen` | `boolean` |  |  |
| `isDismissable` | `boolean` | `true` | Close when the backdrop is clicked. Default true. |
| `isKeyboardDismissDisabled` | `boolean` |  | Disable closing with Escape. |
| `isOpen` | `boolean` |  | Controlled open state (only when not inside a `DialogTrigger`). |
| `layer` | `"dialog" \| "lightbox" \| "confirmation"` | `"dialog"` | Layer tier. lightbox sits above dialogs/drawers; confirmation remains above it. |
| `onOpenChange` | `((isOpen: boolean) => void)` |  |  |
| `overlayClassName` | `string` |  | Classes for the backdrop. |
| `placement` | `"center" \| "top"` | `"center"` | `center` (default) or `top` (15vh from the top — command palettes, search). |
| `role` | `"dialog" \| "alertdialog"` | `"dialog"` | ARIA role. AlertDialog passes `alertdialog`. |
| `size` | `"full" \| "lg" \| "md" \| "sm" \| "xl"` | `"md"` | Max width: sm 400 · md 520 (default) · lg 640 · xl 800 · full (viewport minus overlay padding). |

## Examples

### Sizes

sm 400 · md 520 (default) · lg 640 · xl 800 · full (viewport minus overlay padding).

```tsx
<DialogTrigger>
  <Button variant="outline">Open</Button>
  <Dialog size="lg">…</Dialog>
</DialogTrigger>
```

### Controlled

Open from code (e.g. a shortcut) with isOpen / onOpenChange — no trigger needed.

```tsx
const [open, setOpen] = useState(false);
<Dialog isOpen={open} onOpenChange={setOpen} aria-label="Keyboard shortcuts">…</Dialog>
```

### Layered preview

A lightbox stays above the record dialog; closing the preview returns focus to its trigger.

```tsx
<Dialog layer="lightbox" isOpen={previewOpen} onOpenChange={setPreviewOpen} aria-label="Attachment preview">
  <DialogBody>{image}</DialogBody>
</Dialog>
```

### Literal anatomy

Static component anatomy; bind events in the consuming app.

```tsx
<DialogTrigger><Button>Open details</Button><Dialog><DialogHeader><DialogTitle>Draft details</DialogTitle><DialogDescription>Review this draft.</DialogDescription></DialogHeader><DialogBody>Ready for review.</DialogBody><DialogFooter><DialogClose>Close</DialogClose></DialogFooter></Dialog></DialogTrigger>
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

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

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
          "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
        }
      ]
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
    "layer": {
      "type": "string",
      "enum": [
        "dialog",
        "lightbox",
        "confirmation"
      ],
      "description": "Layer tier. lightbox sits above dialogs/drawers; confirmation remains above it.",
      "default": "dialog"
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
      "type": "boolean"
    },
    "className": {
      "type": "string",
      "description": "Classes for the dialog surface. Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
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
- `dialog/literal-anatomy` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `children` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

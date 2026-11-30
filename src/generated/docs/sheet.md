# Sheet

> Side or bottom panel with a scrolling body, pinned footer and optional swipe close guard.

- Status: **stable**
- Category: Overlays
- Import: `import { Sheet, SheetHeader, SheetTitle, SheetDescription, SheetBody, SheetFooter, SheetClose } from "@revido/kit";`
- Live docs: /design/components/sheet

## When to use

- Record details or edits next to the list the user came from.
- Create / edit forms (the default home for forms), long forms, filters and settings that need more room than a dialog.
- SheetBody owns its padding and column gap; let the body space children and center nested narrow Pages.

## When not to use

- Short blocking decisions or confirmations — use Dialog / AlertDialog.
- Permanent navigation — use the sidebar.

## Keyboard

- Escape — close
- Tab — cycle focus (trapped when modal)
- Swipe down on the bottom grabber — request close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` |  | Accessible name when the sheet has no `SheetTitle`. |
| `children` | `ReactNode \| ((opts: DialogRenderProps) => ReactNode)` |  | Content rendered inside the sheet; provide it when composing its body or slots. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `defaultOpen` | `boolean` |  | Initial uncontrolled open for the sheet; use it when the application does not control subsequent changes. |
| `isDismissable` | `boolean` | `true` | Close when a press outside the sheet ends (the backdrop when modal, the page beside it when not). A non-modal sheet ignores presses on its own menus, selects and dialogs, on controls marked `data-peek-switch`, and drags. Set `false` for a sheet holding unsaved work, or guard with `onInteractOutside`. |
| `isKeyboardDismissDisabled` | `boolean` | `false` | Disable closing with Escape. |
| `isOpen` | `boolean` |  | Controlled open state (only when not inside a `DialogTrigger`). |
| `maxHeight` | `MaxHeight<number \| string>` | `"95vh"` | Maximum height of a bottom sheet. Defaults to `95vh`. |
| `modal` | `boolean` | `true` | `true` (default): blocks the page with a backdrop and traps focus. `false`: a non-modal panel — the page stays usable, focus is not trapped, Escape inside the panel still closes it. Prefer `Peek` for record peeks (resize + cookie width + Enter expand). |
| `onInteractOutside` | `((event: PeekInteractOutsideEvent) => void)` |  | Called before an outside press closes the sheet; `event.preventDefault()` keeps it open (dirty form, confirm step). |
| `onOpenChange` | `((isOpen: boolean) => void)` |  | Receive open changes from the sheet; use it to synchronize controlled state. |
| `onRequestClose` | `(() => boolean \| void)` |  | Called after a downward grabber swipe. Return `false` to keep the sheet open. |
| `side` | `"bottom" \| "left" \| "right"` | `"right"` | Edge it slides in from. Default `right`. |
| `size` | `"lg" \| "md" \| "sm" \| "xl" \| "xs"` | `"md"` | Width for left/right sheets, from the `--drawer-width-*` tokens. Default `md`. |

## Examples

### Decision phone sheet

The bottom sheet stops at 95vh; a grabber requests close, and the footer remains visible above the safe area while the body scrolls.

Usage fragment · Supply the application values shown below.

```tsx
<Sheet side="bottom" maxHeight="95vh" onRequestClose={() => !hasUnsavedEdits}>
  <SheetHeader><SheetTitle>Estimate review</SheetTitle></SheetHeader>
  <SheetBody>…</SheetBody>
  <SheetFooter aria-label="Decide">…</SheetFooter>
</Sheet>
```

### Form drawer

Create/edit forms open in a right-side Sheet, not a Dialog: header, scrolling body, footer with cancel on the start and one primary action on the right.

Usage fragment · Supply the application values shown below.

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

Usage fragment · Supply the application values shown below.

```tsx
<DialogTrigger>
  <Button variant="outline">Filters</Button>
  <Sheet side="left" size="sm">…</Sheet>
</DialogTrigger>
```

### Edit record

Shows edit record with Sheet. Use it for record details or edits next to the list the user came from.

Usage fragment · Supply the application values shown below.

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

Usage fragment · Supply the application values shown below.

```tsx
<Sheet modal={false} isOpen={open} onOpenChange={setOpen} aria-label="Peek">…</Sheet>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--overlay` — Role: modal backdrop tier below dialog panels. Modal backdrop. (oklch(0.13 0.0044 75 / 45%) / dark oklch(0.13 0.0044 75 / 60%))
- `--shadow-dialog` — Dialogs, sheets and the peek panel. (0 4px 8px 0px oklch(0.25 0.02 75 / 6%), 0 24px 48px -8px oklch(0.25 0.02 75 / 20%) / dark 0 0 0 1px oklch(1 0 0 / 7%), 0 24px 48px -8px oklch(0 0 0 / 60%))
- `--drawer-width-sm` — Small drawer. (clamp(340px, 35vw, 500px))
- `--drawer-width-md` — Medium drawer. (clamp(420px, 40vw, 680px))
- `--drawer-width-lg` — Large drawer. (clamp(480px, 45vw, 860px))
- `--drawer-width-xl` — Extra-large drawer. (720px)
- `z-overlay`

## Related

- [Dialog](/design/components/dialog.md)
- [DialogTrigger](/design/components/dialog-trigger.md)
- [ResizableGroup](/design/components/resizable-group.md)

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
          "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
        }
      ],
      "description": "Content rendered inside the sheet; provide it when composing its body or slots."
    },
    "side": {
      "type": "string",
      "enum": [
        "bottom",
        "left",
        "right"
      ],
      "description": "Edge it slides in from. Default `right`.",
      "default": "right"
    },
    "size": {
      "type": "string",
      "enum": [
        "lg",
        "md",
        "sm",
        "xl",
        "xs"
      ],
      "description": "Width for left/right sheets, from the `--drawer-width-*` tokens. Default `md`.",
      "default": "md"
    },
    "modal": {
      "type": "boolean",
      "description": "`true` (default): blocks the page with a backdrop and traps focus.\n`false`: a non-modal panel — the page stays usable, focus is not trapped,\nEscape inside the panel still closes it. Prefer `Peek` for record peeks\n(resize + cookie width + Enter expand).",
      "default": true
    },
    "isDismissable": {
      "type": "boolean",
      "description": "Close when a press outside the sheet ends (the backdrop when modal, the page beside it when not). A non-modal sheet\nignores presses on its own menus, selects and dialogs, on controls marked `data-peek-switch`, and drags. Set `false`\nfor a sheet holding unsaved work, or guard with `onInteractOutside`.",
      "default": true
    },
    "isKeyboardDismissDisabled": {
      "type": "boolean",
      "description": "Disable closing with Escape.",
      "default": false
    },
    "isOpen": {
      "type": "boolean",
      "description": "Controlled open state (only when not inside a `DialogTrigger`)."
    },
    "defaultOpen": {
      "type": "boolean",
      "description": "Initial uncontrolled open for the sheet; use it when the application does not control subsequent changes."
    },
    "maxHeight": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        },
        {
          "type": "string"
        }
      ],
      "description": "Maximum height of a bottom sheet. Defaults to `95vh`.",
      "default": "95vh"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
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
    "name": "onInteractOutside",
    "payload": {
      "type": "object",
      "properties": {
        "target": {
          "x-kit-unsupported": "Element is a runtime object, not a JSON object.",
          "description": "The element that was pressed outside the panel."
        },
        "pointerType": {
          "type": "string",
          "description": "`mouse`, `touch` or `pen`."
        },
        "originalEvent": {
          "x-kit-unsupported": "PointerEvent contains browser objects; bind the event in the app.",
          "description": "The pointer-up that completed the press."
        },
        "defaultPrevented": {
          "type": "boolean"
        },
        "preventDefault": {
          "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
          "description": "Keep the panel open: for unsaved edits, a confirm-discard step, or a control that switches records."
        }
      },
      "required": [
        "target",
        "pointerType",
        "originalEvent",
        "defaultPrevented",
        "preventDefault"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  },
  {
    "name": "onRequestClose",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `sheet/form-drawer` — Create/edit forms open in a right-side Sheet, not a Dialog: header, scrolling body, footer with cancel on the start and one primary action on the right.
- `sheet/sides` — Right is the default; bottom suits mobile-first flows.
- `sheet/edit-record` — Shows edit record with Sheet. Use it for record details or edits next to the list the user came from.

## Unsupported props

- `children` — Function/render prop requires application code; it is not a literal or binding.
- `onInteractOutside.payload.target` — Element is a runtime object, not a JSON object.
- `onInteractOutside.payload.originalEvent` — PointerEvent contains browser objects; bind the event in the app.
- `onInteractOutside.payload.preventDefault` — Function/render prop requires application code; it is not a literal or binding.
- `onInteractOutside` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onRequestClose` — Event handlers are not settable props; use component events/actions with an app binding.

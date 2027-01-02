# Sheet

> Side or bottom panel with a scrolling body, pinned footer and optional swipe close guard.

- Status: **stable**
- Category: Overlays
- Import: `import { Sheet, SheetHeader, SheetTitle, SheetDescription, SheetBody, SheetFooter, SheetClose } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/sheet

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
| `children` | `ReactNode \| ((opts: DialogRenderProps) => ReactNode)` |  | The sheet's parts: header, body and footer. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `defaultOpen` | `boolean` |  | Starts open, when uncontrolled. |
| `finalFocusRef` | `RefObject<HTMLElement>` |  | Element to restore focus to when the surface closes (e.g., if the trigger unmounted). |
| `initialFocusRef` | `RefObject<HTMLElement>` |  | Element to focus when the surface opens instead of the first tabbable element. |
| `inline` | `boolean` | `false` | Draws the sheet open in the page where you write it, for docs, previews and tests. It covers nothing and does not take the focus. It is as high as its place. Use it without a trigger. `isOpen={false}` hides it, and a close button in it only calls `onOpenChange`. |
| `isDismissable` | `boolean` |  | Close on a click outside (backdrop). Default true when modal, false when not. |
| `isKeyboardDismissDisabled` | `boolean` | `false` | Disable closing with Escape. |
| `isOpen` | `boolean` |  | Controlled open state (only when not inside a `DialogTrigger`). |
| `maxHeight` | `MaxHeight<number \| string>` | `"95dvh"` | Maximum height of a bottom sheet. Defaults to `95dvh`; an open keyboard takes its part off. |
| `modal` | `boolean` | `true` | `true` (default): blocks the page with a backdrop and traps focus. `false`: a non-modal panel — the page stays usable, focus is not trapped, Escape inside the panel still closes it. Prefer `Peek` for record peeks (resize + cookie width + Enter expand). |
| `onOpenChange` | `((isOpen: boolean) => void)` |  | Called when it opens or closes. |
| `onRequestClose` | `(() => boolean \| void)` |  | Called when a bottom sheet is dragged or flicked down by its grabber. Return `false` to keep it open; it then slides back. |
| `side` | `"bottom" \| "left" \| "right"` | `"right"` | Edge it slides in from. Default `right`. |
| `size` | `"lg" \| "md" \| "sm" \| "xl" \| "xs"` | `"md"` | Width for left/right sheets, from the `--drawer-width-*` tokens. Default `md`. |

## Examples

### Decision phone sheet

The bottom sheet stops at 95dvh; a grabber requests close, and the footer remains visible above the safe area while the body scrolls.

Usage fragment · Supply the application values shown below.

```tsx
<Sheet side="bottom" maxHeight="95dvh" onRequestClose={() => !hasUnsavedEdits}>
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

### Pickers in a drawer

Side sheets float inset from the viewport with rounded corners. Popovers, menus, calendars and the Filter popover opened inside flip and shift to stay inside the viewport and the drawer, and cap their width to the space available — a 34rem filter in a narrow drawer or on a phone shrinks instead of being clipped.

Usage fragment · Supply the application values shown below.

```tsx
<DialogTrigger>
  <Button>Edit invoice</Button>
  <Sheet size="lg">
    <SheetHeader><SheetTitle>Invoice</SheetTitle></SheetHeader>
    <SheetBody>
      <FilterButton fields={fields} value={filters} onChange={setFilters} />
      <DatePicker label="Invoice date" displayFormat="day-month" />
      <NumberField label="Amount" align="end" endAdornment="EUR" />
      <MenuTrigger><Button>Add line</Button><Menu>…</Menu></MenuTrigger>
    </SheetBody>
  </Sheet>
</DialogTrigger>
```

### Sides

Right is the default; bottom suits mobile-first flows.

Usage fragment · Supply the application values shown below.

```tsx
<DialogTrigger>
  <Button variant="outline">Filters</Button>
  <Sheet side="left" size="sm">
    <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
    <SheetBody>…</SheetBody>
  </Sheet>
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
      <SheetDescription>Deal · Willow Clinic</SheetDescription>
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

### Open in the page

`inline` draws the sheet where you write it, as high as its place, for docs, previews and tests. It covers nothing.

Usage fragment · Supply the application values shown below.

```tsx
<Sheet inline size="sm">
  <SheetHeader>
    <SheetTitle>Website redesign</SheetTitle>
    <SheetDescription>Deal · Willow Clinic</SheetDescription>
  </SheetHeader>
  <SheetBody>Stage: Proposal sent</SheetBody>
  <SheetFooter>
    <SheetClose />
    <Button>Save changes</Button>
  </SheetFooter>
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
      "anyOf": [
        {
          "x-kit": "node"
        },
        {
          "x-kit-unsupported": "Function or render prop; needs app code."
        }
      ],
      "description": "The sheet's parts: header, body and footer."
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
      "description": "Close on a click outside (backdrop). Default true when modal, false when not."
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
      "description": "Maximum height of a bottom sheet. Defaults to `95dvh`; an open keyboard takes its part off.",
      "default": "95dvh"
    },
    "inline": {
      "type": "boolean",
      "description": "Draws the sheet open in the page where you write it, for docs, previews and tests. It covers nothing and does not take\nthe focus. It is as high as its place. Use it without a trigger. `isOpen={false}` hides it, and a close button in it only calls `onOpenChange`.",
      "default": false
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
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
- `sheet/open-in-the-page` — `inline` draws the sheet where you write it, as high as its place, for docs, previews and tests. It covers nothing.

## Unsupported props

- `children` — Function or render prop; needs app code.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `initialFocusRef` — React refs point to mounted objects; wire them in the app.
- `finalFocusRef` — React refs point to mounted objects; wire them in the app.
- `onRequestClose` — Event handler; use component events/actions with an app binding.

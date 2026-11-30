# Peek

> Record peek — floats inset like the page shell (rounded card, shell inset), slides in/out from the right, resizable, cookie-persisted width. Page controls under it are inert; at full viewport width it is a modal dialog. Enter expands within the same inset.

- Status: **stable**
- Category: Overlays
- Import: `import { Peek, PeekHeader, PeekTitle, PeekDescription, PeekBody, PeekFooter, PeekClose, peekWidthFromCookie } from "@revido/kit";`
- Live docs: /design/components/peek

Record peek: springs in from the right beside the page, drag (or ←/→ on the
handle) resizes it, width is remembered in a cookie, Enter expands to full
width when focus is inside.

Focus containment: page controls that sit under the Peek are made `inert`, so
Tab never lands on something you cannot see. A partial-width Peek leaves the
visible rest of the page usable (Tab from its last control returns to the
opener). When the Peek is as wide as the viewport it is modal: `aria-modal`,
the rest of the app is `inert`, and Tab wraps inside it. Escape and the close
button return focus to the opener.

Floats inset from the viewport like the dashboard content panel (`--shell-inset`
/ `--peek-inset`), with card radius and shadow — not flush full-bleed.
Expanded mode keeps the same inset on all sides. Compose with PeekHeader /
PeekTitle / PeekBody / PeekFooter. For modal forms use Sheet.

## When to use

- Space-to-peek on a list row (details beside the list).
- Quick inspection of a record without leaving the page.

## When not to use

- Forms that must block the page at every width — use Sheet or Dialog (Peek is modal only at full viewport width).
- Full-page records — use a route + Page frame.

## Keyboard

- Enter — expand / collapse to full width (focus inside)
- Escape — close when focus is inside; focus returns to the opener
- Tab / Shift+Tab — stay in the peek and the visible page; from the last control Tab returns to the opener (wraps inside a full-width peek)
- ← / → on resize handle — nudge width (the handle is not a tab stop when the peek is full width)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` |  | Accessible name when there is no PeekTitle. |
| `children` | `ReactNode` |  | Content rendered inside the peek; provide it when composing its body or slots. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `defaultExpanded` | `boolean` | `false` | Initial uncontrolled expanded for the peek; use it when the application does not control subsequent changes. |
| `defaultOpen` | `boolean` |  | Initial uncontrolled open for the peek; use it when the application does not control subsequent changes. |
| `dismissOnOutsidePress` | `boolean` | `true` | Pressing outside the Peek closes it (mouse or touch, on the page beside it or the inset around it); Escape inside it closes too. Presses inside the Peek, inside menus, selects, popovers, tooltips, toasts and dialogs it opened, on controls marked `data-peek-switch`, or that end a drag or text selection are not outside. While a select or menu of the Peek is open the press closes that first and the Peek stays. Set `false` for a drawer that holds unsaved work you do not want a stray click to reach, or guard with `onInteractOutside`. |
| `expanded` | `boolean` |  | Controlled expanded (full-width) state. |
| `isOpen` | `boolean` |  | Controlled open for the peek; provide it when the application owns this state. |
| `onExitComplete` | `(() => void)` |  | Fires after the close slide-out finishes. Keep the Peek mounted until then so exit motion can play. |
| `onExpandedChange` | `((expanded: boolean) => void)` |  | Receive expanded changes from the peek; use it to synchronize controlled state. |
| `onInteractOutside` | `((event: PeekInteractOutsideEvent) => void)` |  | Called before an outside press dismisses the Peek. Call `event.preventDefault()` to keep it open, for example while a form is dirty or to ask "Discard changes?" first, then close through your own state. |
| `onOpenChange` | `((isOpen: boolean) => void)` |  | Receive open changes from the peek; use it to synchronize controlled state. |
| `size` | `"default" \| "md" \| "record" \| "sm"` | `"default"` | Initial width from Kit layout tokens, before optional user resizing. |
| `widthCookie` | `string` |  | Cookie name used to remember the peek width across sessions (e.g. `"revido-peek-width"`). Omit to skip persistence. |

## Examples

### Dismiss on an outside press

Pressing outside closes the peek (mouse or touch); Escape inside closes it; focus returns to the opener. A row marked data-peek-switch (DataTable rows with a row action are) switches the record instead. Menus, selects, tooltips and dialogs opened from the peek are not outside; an open select takes the press first. A drag or text selection never dismisses. Opt out with dismissOnOutsidePress={false}, or guard with onInteractOutside.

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

### Resizable peek

Shows resizable peek with Peek. Use it for space-to-peek on a list row (details beside the list).

Usage fragment · Supply the application values shown below.

```tsx
<Peek isOpen={open} onOpenChange={setOpen} widthCookie="revido-peek-width">
  <PeekHeader>
    <EditableTitle value={title} onChange={setTitle} />
    <PeekClose />
  </PeekHeader>
  <PeekBody>…</PeekBody>
</Peek>
```

### Full width is modal

At full viewport width the peek is a modal dialog: the rest of the app is inert and Tab wraps inside it.

Usage fragment · Supply the application values shown below.

```tsx
<Peek isOpen={open} onOpenChange={setOpen} defaultExpanded aria-label="Task peek">…</Peek>
```

### Literal anatomy

Static component anatomy; bind events in the consuming app.

Usage fragment · Supply the application values shown below.

```tsx
<Peek defaultOpen={false}><PeekHeader><PeekTitle>Draft</PeekTitle><PeekDescription>Inspect this draft.</PeekDescription></PeekHeader><PeekBody>Ready for review.</PeekBody><PeekFooter><PeekClose>Close</PeekClose></PeekFooter></Peek>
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
      "x-kit": "node",
      "description": "Content rendered inside the peek; provide it when composing its body or slots."
    },
    "isOpen": {
      "type": "boolean",
      "description": "Controlled open for the peek; provide it when the application owns this state."
    },
    "defaultOpen": {
      "type": "boolean",
      "description": "Initial uncontrolled open for the peek; use it when the application does not control subsequent changes."
    },
    "dismissOnOutsidePress": {
      "type": "boolean",
      "description": "Pressing outside the Peek closes it (mouse or touch, on the page beside it or the inset around it); Escape inside\nit closes too. Presses inside the Peek, inside menus, selects, popovers, tooltips, toasts and dialogs it opened,\non controls marked `data-peek-switch`, or that end a drag or text selection are not outside. While a select or menu\nof the Peek is open the press closes that first and the Peek stays. Set `false` for a drawer that holds unsaved\nwork you do not want a stray click to reach, or guard with `onInteractOutside`.",
      "default": true
    },
    "widthCookie": {
      "type": "string",
      "description": "Cookie name used to remember the peek width across sessions\n(e.g. `\"revido-peek-width\"`). Omit to skip persistence."
    },
    "size": {
      "type": "string",
      "enum": [
        "default",
        "md",
        "record",
        "sm"
      ],
      "description": "Initial width from Kit layout tokens, before optional user resizing.",
      "default": "default"
    },
    "expanded": {
      "type": "boolean",
      "description": "Controlled expanded (full-width) state."
    },
    "defaultExpanded": {
      "type": "boolean",
      "description": "Initial uncontrolled expanded for the peek; use it when the application does not control subsequent changes.",
      "default": false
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
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  },
  {
    "name": "onExitComplete",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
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
    "name": "onExpandedChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `peek/literal-anatomy` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onExitComplete` — Event handlers are not settable props; use component events/actions with an app binding.
- `onInteractOutside.payload.target` — Element is a runtime object, not a JSON object.
- `onInteractOutside.payload.originalEvent` — PointerEvent contains browser objects; bind the event in the app.
- `onInteractOutside.payload.preventDefault` — Function/render prop requires application code; it is not a literal or binding.
- `onInteractOutside` — Event handlers are not settable props; use component events/actions with an app binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.

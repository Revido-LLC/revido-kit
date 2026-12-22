# Peek

> Record peek — floats inset like the page shell (rounded card, shell inset), slides in/out from the right, resizable, cookie-persisted width. Page controls under it are inert; at full viewport width it is a modal dialog. Enter expands within the same inset.

- Status: **stable**
- Category: Overlays
- Import: `import { Peek, PeekHeader, PeekTitle, PeekDescription, PeekBody, PeekFooter, PeekClose, peekWidthFromCookie } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/peek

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
| `expanded` | `boolean` |  | Controlled expanded (full-width) state. |
| `isOpen` | `boolean` |  | Controlled open for the peek; provide it when the application owns this state. |
| `onExitComplete` | `(() => void)` |  | Fires after the close slide-out finishes. Keep the Peek mounted until then so exit motion can play. |
| `onExpandedChange` | `((expanded: boolean) => void)` |  | Receive expanded changes from the peek; use it to synchronize controlled state. |
| `onOpenChange` | `((isOpen: boolean) => void)` |  | Receive open changes from the peek; use it to synchronize controlled state. |
| `size` | `"default" \| "md" \| "record" \| "sm"` | `"default"` | Initial width from Kit layout tokens, before optional user resizing. |
| `widthCookie` | `string` |  | Cookie name used to remember the peek width across sessions (e.g. `"revido-peek-width"`). Omit to skip persistence. |

## Examples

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

### Client summary

Open a short summary while the page behind it stays in place.

Usage fragment · Supply the application values shown below.

```tsx
<DialogTrigger>
  <Button variant="outline">View client</Button>
  <Peek>
    <PeekHeader>
      <PeekTitle>Harbor Studio</PeekTitle>
      <PeekDescription>Client since March 2024</PeekDescription>
    </PeekHeader>
    <PeekBody>Two active projects and one unpaid invoice.</PeekBody>
    <PeekFooter>
      <PeekClose>Close</PeekClose>
    </PeekFooter>
  </Peek>
</DialogTrigger>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--shadow-dialog` — Dialogs, sheets and the peek panel. (0 4px 8px 0px oklch(0.25 0.02 75 / 6%), 0 24px 48px -8px oklch(0.25 0.02 75 / 20%) / dark 0 0 0 1px oklch(1 0 0 / 7%), 0 24px 48px -8px oklch(0 0 0 / 60%))
- `z-modal`
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `rounded-card`

## Related

- [Sheet](https://kit.revido.co/components/sheet.md)
- [ListView](https://kit.revido.co/components/list-view.md)
- [EditableTitle](https://kit.revido.co/components/editable-title.md)
- [Dialog](https://kit.revido.co/components/dialog.md)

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
    "name": "onExpandedChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `peek/client-summary` — Open a short summary while the page behind it stays in place.

## Unsupported props

- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onExitComplete` — Event handlers are not settable props; use component events/actions with an app binding.
- `onExpandedChange` — Event handlers are not settable props; use component events/actions with an app binding.

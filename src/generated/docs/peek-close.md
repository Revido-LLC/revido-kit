# PeekClose

> A button that closes the Peek, for a Cancel or Done in its footer.

- Status: **stable**
- Category: Overlays
- Import: `import { PeekClose } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/peek-close

A button that closes the Peek, for a Cancel or Done in its footer.

## When to use

- Use PeekClose in Peek.

## When not to use

- Use Peek for the full pattern.

## Keyboard

- Enter — expand / collapse to full width (focus inside)
- Escape — close when focus is inside; focus returns to the opener
- Tab / Shift+Tab — stay in the peek and the visible page; from the last control Tab returns to the opener (wraps inside a full-width peek)
- ← / → on resize handle — nudge width (the handle is not a tab stop when the peek is full width)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `asChild` | `boolean` |  | Render the single child (e.g. a Next `<Link>`) with button styles instead of a `<button>`. |
| `disabledReason` | `string` |  | With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this reason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a non-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`. |
| `height` | `"fixed" \| "content"` |  | `content` lets the button grow with what it holds: a title over a detail, or a name that wraps. The text starts at the start, in normal weight, and one line is as high as the size. `fixed` (default) is one line and cuts off the rest. |
| `href` | `string` |  | Navigate on press through the Kit router (client-side in Next via NextKitProvider). |
| `loading` | `boolean` |  | Shows a spinner, keeps the width, and blocks presses. The button is natively disabled, so it drops keyboard focus; use `pending` for an action the person just started from the keyboard. |
| `onPress` | `(() => void)` |  | React Aria press handler (mouse, touch, keyboard, screen reader). `onClick` works too, keyboard included. |
| `onPressEnd` | `((event: PressEvent) => void)` |  | React Aria press end (release, pointer leaving the button, or key up). |
| `onPressStart` | `((event: PressEvent) => void)` |  | React Aria press start (pointer down, or Space/Enter down). Used by `HoldToConfirmButton`. |
| `pending` | `boolean` |  | An action is in flight. Sets `aria-busy="true"` and `aria-disabled="true"`, shows a spinner before the label, and ignores click, Enter and Space, but never sets `disabled`, so focus stays on the button the person pressed. Replace the label while it is set (for example "Checking outcome…"); the spinner is decorative and adds no name. With an `href` it renders as a non-link `button` and does not navigate. `loading` and `disabled` win over it; no effect with `asChild`. |
| `reloadDocument` | `boolean` |  | With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the page unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download or a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating, unfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a button. It brings `target`, `rel` and `download`, which apply only here: `target="_blank"` also adds `rel="noopener noreferrer"` (merged with your `rel`) and a screen-reader note that it opens in a new tab; `download` (true, or a file name) downloads the target. |
| `shape` | `"button" \| "pill" \| "control"` |  | `button` (default) follows the theme's `radius.button`, `control` matches form fields, `pill` is always round. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "icon-xs" \| "icon-sm" \| "icon" \| "icon-lg"` |  | Button height: a compact size in dense toolbars, an icon size for icon-only buttons. |
| `variant` | `"primary" \| "secondary" \| "outline" \| "primary-outline" \| "ghost" \| "quiet" \| "danger" \| "link"` |  | Action priority: primary for the main action, secondary or ghost for quieter ones, danger for destructive ones. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

See [Peek](https://kit.revido.co/components/peek.md) for the complete composition.

## Examples

### Resizable peek

Shows PeekClose in the Peek pattern. Use it when composing that part of Peek.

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
    "variant": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "primary",
            "secondary",
            "outline",
            "primary-outline",
            "ghost",
            "quiet",
            "danger",
            "link"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "Action priority: primary for the main action, secondary or ghost for quieter ones, danger for destructive ones.",
      "default": "outline"
    },
    "size": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "xs",
            "sm",
            "md",
            "lg",
            "icon-xs",
            "icon-sm",
            "icon",
            "icon-lg"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "Button height: a compact size in dense toolbars, an icon size for icon-only buttons."
    },
    "shape": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "button",
            "pill",
            "control"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "`button` (default) follows the theme's `radius.button`, `control` matches form fields, `pill` is always round."
    },
    "height": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "fixed",
            "content"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "`content` lets the button grow with what it holds: a title over a detail, or a name that wraps. The text starts at\nthe start, in normal weight, and one line is as high as the size. `fixed` (default) is one line and cuts off the rest."
    },
    "asChild": {
      "type": "boolean",
      "description": "Render the single child (e.g. a Next `<Link>`) with button styles instead of a `<button>`."
    },
    "href": {
      "type": "string",
      "description": "Navigate on press through the Kit router (client-side in Next via NextKitProvider)."
    },
    "reloadDocument": {
      "type": "boolean",
      "description": "With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the\npage unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download\nor a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating,\nunfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a\nbutton.\n\nIt brings `target`, `rel` and `download`, which apply only here: `target=\"_blank\"` also adds\n`rel=\"noopener noreferrer\"` (merged with your `rel`) and a screen-reader note that it opens in a new tab;\n`download` (true, or a file name) downloads the target."
    },
    "loading": {
      "type": "boolean",
      "description": "Shows a spinner, keeps the width, and blocks presses. The button is natively disabled, so it drops keyboard focus; use `pending` for an action the person just started from the keyboard."
    },
    "pending": {
      "type": "boolean",
      "description": "An action is in flight. Sets `aria-busy=\"true\"` and `aria-disabled=\"true\"`, shows a spinner before the label,\nand ignores click, Enter and Space, but never sets `disabled`, so focus stays on the button the person pressed.\nReplace the label while it is set (for example \"Checking outcome…\"); the spinner is decorative and adds no name.\nWith an `href` it renders as a non-link `button` and does not navigate. `loading` and `disabled` win over it;\nno effect with `asChild`."
    },
    "disabledReason": {
      "type": "string",
      "description": "With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this\nreason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a\nnon-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`."
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "target": {
      "type": "string"
    },
    "disabled": {
      "type": "boolean"
    },
    "form": {
      "type": "string"
    },
    "name": {
      "type": "string"
    },
    "type": {
      "type": "string",
      "enum": [
        "submit",
        "reset",
        "button"
      ]
    },
    "value": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        {
          "type": "number"
        }
      ]
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

### Events

```json
[
  {
    "name": "onPress",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onPressStart",
    "payload": {
      "x-kit-unsupported": "PressEvent contains browser objects; bind the event in the app."
    }
  },
  {
    "name": "onPressEnd",
    "payload": {
      "x-kit-unsupported": "PressEvent contains browser objects; bind the event in the app."
    }
  }
]
```

## Candidates

- `peek-close/client-summary` — Open a short summary while the page behind it stays in place.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPress` — Event handler; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handler; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handler; use component events/actions with an app binding.

# KanbanCardMenuButton

> The "⋯" button (or another icon via `children`).

- Status: **stable**
- Category: Layout
- Import: `import { KanbanCardMenuButton } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/kanban-card-menu-button

The "⋯" button (or another icon via `children`). Pass `onClick` (it never bubbles to the card) or use it as a menu trigger.

## When to use

- Use KanbanCardMenuButton in KanbanBoard.

## When not to use

- Use KanbanBoard for the full pattern.

## Keyboard

- Tab focuses the board or its card controls.
- ArrowLeft/ArrowRight scroll one column when the board is focused; Home/End reach the ends.
- Card and drag controls retain their own keyboard events.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `asChild` | `boolean` |  | Render the single child (e.g. a Next `<Link>`) with button styles instead of a `<button>`. |
| `disabledReason` | `string` |  | With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this reason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a non-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`. |
| `height` | `"fixed" \| "content"` |  | `content` lets the button grow with what it holds: a title over a detail, or a name that wraps. The text starts at the start, in normal weight, and one line is as high as the size. `fixed` (default) is one line and cuts off the rest. |
| `href` | `string` |  | Navigate on press through the Kit router (client-side in Next via NextKitProvider). |
| `label` | `string` |  | Accessible name of the menu button. |
| `loading` | `boolean` |  | Shows a spinner, keeps the width, and blocks presses. The button is natively disabled, so it drops keyboard focus; use `pending` for an action the person just started from the keyboard. |
| `onPress` | `(() => void)` |  | React Aria press handler (mouse, touch, keyboard, screen reader). `onClick` works too, keyboard included. |
| `onPressEnd` | `((event: PressEvent) => void)` |  | React Aria press end (release, pointer leaving the button, or key up). |
| `onPressStart` | `((event: PressEvent) => void)` |  | React Aria press start (pointer down, or Space/Enter down). Used by `HoldToConfirmButton`. |
| `pending` | `boolean` |  | An action is in flight. Sets `aria-busy="true"` and `aria-disabled="true"`, shows a spinner before the label, and ignores click, Enter and Space, but never sets `disabled`, so focus stays on the button the person pressed. Replace the label while it is set (for example "Checking outcome…"); the spinner is decorative and adds no name. With an `href` it renders as a non-link `button` and does not navigate. `loading` and `disabled` win over it; no effect with `asChild`. |
| `reloadDocument` | `boolean` |  | With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the page unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download or a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating, unfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a button. It brings `target`, `rel` and `download`, which apply only here: `target="_blank"` also adds `rel="noopener noreferrer"` (merged with your `rel`) and a screen-reader note that it opens in a new tab; `download` (true, or a file name) downloads the target. |
| `shape` | `"button" \| "pill" \| "control"` |  | `button` (default) follows the theme's `radius.button`, `control` matches form fields, `pill` is always round. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

See [KanbanBoard](https://kit.revido.co/components/kanban-board.md) for the complete composition.

## Examples

### Card actions button

Shows KanbanCardMenuButton in the KanbanBoard pattern. Use it when composing that part of KanbanBoard.

Usage fragment · Supply the application values shown below.

```tsx
<KanbanCardMenuButton label="Actions for Fernwood rebrand" />
```

## Tokens

- `kanban-column-width`
- `spacing`
- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `border-border-subtle`
- `--radius-card` — Cards and panels. (0.75rem)
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [Page](https://kit.revido.co/components/page.md)
- [StatusIcon](https://kit.revido.co/components/status-icon.md)
- [Tooltip](https://kit.revido.co/components/tooltip.md)
- [Card](https://kit.revido.co/components/card.md)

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
    "label": {
      "type": "string",
      "description": "Accessible name of the menu button."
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

- `kanban-card-menu-button/card-actions-button` — Name the card in the label, because a board repeats this button on every card.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onPress` — Event handler; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handler; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handler; use component events/actions with an app binding.

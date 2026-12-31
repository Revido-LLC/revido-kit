# HoldToConfirmButton

> A button that only fires `onConfirm` after being pressed and held, with a
fill that grows across the button while you hold.

- Status: **stable**
- Category: Actions
- Import: `import { HoldToConfirmButton } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/hold-to-confirm-button

A button that only fires `onConfirm` after being pressed and held, with a
fill that grows across the button while you hold. Releasing early cancels.
Use it as the confirm action of a destructive, irreversible step (it is what
`AlertDialog confirmMode="hold"` renders); a normal click is never enough.

Works with a mouse, touch, pen, and the keyboard (hold Space or Enter). Assistive
technology that can only "activate" a control (no separate down/up, e.g. a
screen reader's virtual click) confirms immediately, since holding is
impossible there. Not for routine actions (use `Button`) or undoable ones.

## When to use

- Use HoldToConfirmButton in Button.

## When not to use

- Use Button for the full pattern.

## Keyboard

- Enter / Space — activate (or toggle, with aria-pressed)
- Tab — move focus (soft cobalt halo)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onConfirm` (required) | `() => void` |  | Runs once the button has been held for `holdDurationMs`. |
| `children` | `ReactNode` |  | Button text. |
| `disabledReason` | `string` |  | With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this reason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a non-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`. |
| `height` | `"fixed" \| "content"` |  | `content` lets the button grow with what it holds: a title over a detail, or a name that wraps. The text starts at the start, in normal weight, and one line is as high as the size. `fixed` (default) is one line and cuts off the rest. |
| `holdDurationMs` | `number` | `1200` | How long the press must be held, in milliseconds. |
| `holdHint` | `string` |  | Screen-reader instruction, linked with `aria-describedby`. Default: "Press and hold for 1.2 seconds to confirm." Translate it when you localise. |
| `loading` | `boolean` | `false` | Shows a spinner, keeps the width, and blocks presses. The button is natively disabled, so it drops keyboard focus; use `pending` for an action the person just started from the keyboard. |
| `pending` | `boolean` |  | An action is in flight. Sets `aria-busy="true"` and `aria-disabled="true"`, shows a spinner before the label, and ignores click, Enter and Space, but never sets `disabled`, so focus stays on the button the person pressed. Replace the label while it is set (for example "Checking outcome…"); the spinner is decorative and adds no name. With an `href` it renders as a non-link `button` and does not navigate. `loading` and `disabled` win over it; no effect with `asChild`. |
| `reloadDocument` | `boolean` |  | With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the page unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download or a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating, unfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a button. It brings `target`, `rel` and `download`, which apply only here: `target="_blank"` also adds `rel="noopener noreferrer"` (merged with your `rel`) and a screen-reader note that it opens in a new tab; `download` (true, or a file name) downloads the target. |
| `shape` | `"button" \| "pill" \| "control"` |  | `button` (default) follows the theme's `radius.button`, `control` matches form fields, `pill` is always round. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "icon-xs" \| "icon-sm" \| "icon" \| "icon-lg"` |  | Button height: a compact size in dense toolbars, an icon size for icon-only buttons. |
| `variant` | `"primary" \| "secondary" \| "outline" \| "primary-outline" \| "ghost" \| "quiet" \| "danger" \| "link"` |  | Action priority: primary for the main action, secondary or ghost for quieter ones, danger for destructive ones. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

See [Button](https://kit.revido.co/components/button.md) for the complete composition.

## Examples

### Hold to confirm

Shows HoldToConfirmButton in the Button pattern. Use it when composing that part of Button.

Usage fragment · Supply the application values shown below.

```tsx
const [confirmed, setConfirmed] = useState(0);
<HoldToConfirmButton variant="danger" onConfirm={() => setConfirmed((count) => count + 1)}>
  <Trash2 /> Hold to delete
</HoldToConfirmButton>
<span role="status">{confirmed} confirmed</span>
<Button variant="ghost" size="sm" disabled={confirmed === 0} onPress={() => setConfirmed(0)}>Reset</Button>
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-hover` — Hovered primary fill. Derived from the brand so the label keeps AA contrast. (oklch(0.488 0.205 269.41))
- `--secondary` — Role: neutral control fill tier, visible on popovers and dialogs. Secondary (neutral) control fill. Dark: one step above popovers, so it still shows in dialogs, sheets and menus. (oklch(0.95 0.0029 75) / dark oklch(0.31 0.007 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.68 0.15 27 / 12%) / dark oklch(0.65 0.15 27 / 18%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-button` — Buttons, icon buttons, segmented tabs and button toolbars. As round as fields unless the theme sets radius.button; 9999 is a full pill. (0.5rem)
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--size-control` — Default control height. (2rem)

## Related

- [Link](https://kit.revido.co/components/link.md)
- [Menu](https://kit.revido.co/components/menu.md)
- [Dialog](https://kit.revido.co/components/dialog.md)
- [AlertDialog](https://kit.revido.co/components/alert-dialog.md)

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
      "description": "Action priority: primary for the main action, secondary or ghost for quieter ones, danger for destructive ones."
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
    "reloadDocument": {
      "type": "boolean",
      "description": "With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the\npage unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download\nor a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating,\nunfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a\nbutton.\n\nIt brings `target`, `rel` and `download`, which apply only here: `target=\"_blank\"` also adds\n`rel=\"noopener noreferrer\"` (merged with your `rel`) and a screen-reader note that it opens in a new tab;\n`download` (true, or a file name) downloads the target."
    },
    "loading": {
      "type": "boolean",
      "description": "Shows a spinner, keeps the width, and blocks presses. The button is natively disabled, so it drops keyboard focus; use `pending` for an action the person just started from the keyboard.",
      "default": false
    },
    "pending": {
      "type": "boolean",
      "description": "An action is in flight. Sets `aria-busy=\"true\"` and `aria-disabled=\"true\"`, shows a spinner before the label,\nand ignores click, Enter and Space, but never sets `disabled`, so focus stays on the button the person pressed.\nReplace the label while it is set (for example \"Checking outcome…\"); the spinner is decorative and adds no name.\nWith an `href` it renders as a non-link `button` and does not navigate. `loading` and `disabled` win over it;\nno effect with `asChild`."
    },
    "disabledReason": {
      "type": "string",
      "description": "With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this\nreason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a\nnon-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`."
    },
    "holdDurationMs": {
      "type": "number",
      "description": "How long the press must be held, in milliseconds.",
      "default": 1200
    },
    "holdHint": {
      "type": "string",
      "description": "Screen-reader instruction, linked with `aria-describedby`. Default:\n\"Press and hold for 1.2 seconds to confirm.\" Translate it when you localise."
    },
    "children": {
      "x-kit": "node",
      "description": "Button text."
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
    "name": "onConfirm",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `hold-to-confirm-button/hold-to-delete` — Use HoldToConfirmButton when a single stray click could remove someone's work.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onConfirm` — Event handler; use component events/actions with an app binding.

# HoldToConfirmButton

> A button that only fires `onConfirm` after being pressed and held, with a
fill that grows across the button while you hold.

- Status: **stable**
- Category: Actions
- Import: `import { HoldToConfirmButton } from "@revido/kit";`
- Live docs: /design/components/hold-to-confirm-button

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
| `children` | `ReactNode` |  | Content rendered inside the hold to confirm button; provide it when composing its body or slots. |
| `disabledReason` | `string` |  | With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this reason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a non-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`. |
| `download` | `boolean \| string` |  | Download the target as a file; a string suggests the file name. Only for a `reloadDocument` link. |
| `holdDurationMs` | `number` | `1200` | How long the press must be held, in milliseconds. |
| `holdHint` | `string` |  | Screen-reader instruction, linked with `aria-describedby`. Default: "Press and hold for 1.2 seconds to confirm." Translate it when you localise. |
| `loading` | `boolean` | `false` | Shows a spinner, keeps the width, and blocks presses. The button is natively disabled, so it drops keyboard focus; use `pending` for an action the person just started from the keyboard. |
| `pending` | `boolean` |  | An action is in flight. Sets `aria-busy="true"` and `aria-disabled="true"`, shows a spinner before the label, and ignores click, Enter and Space, but never sets `disabled`, so focus stays on the button the person pressed. Replace the label while it is set (for example "Checking outcome…"); the spinner is decorative and adds no name. With an `href` it renders as a non-link `button` and does not navigate. `loading` and `disabled` win over it; no effect with `asChild`. |
| `rel` | `string` |  | Link relationship tokens for a `reloadDocument` link, merged with the `noopener noreferrer` that `target="_blank"` requires. Ignored without `reloadDocument`. |
| `reloadDocument` | `boolean` |  | With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the page unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download or a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating, unfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a button. |
| `shape` | `"pill" \| "control"` |  | Pill by default. Use control to align shape with form and toolbar controls. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "icon-xs" \| "icon-sm" \| "icon" \| "icon-lg"` |  | Button height and icon treatment; choose a compact size for dense toolbars and an icon size for icon-only controls. |
| `target` | `HTMLAttributeAnchorTarget` |  | Where a `reloadDocument` link opens. `_blank` also adds `rel="noopener noreferrer"` and a screen-reader note that it opens in a new tab. Ignored without `reloadDocument`. |
| `variant` | `"primary" \| "secondary" \| "outline" \| "ghost" \| "quiet" \| "danger" \| "link"` |  | Visual action priority; choose primary for the main action, secondary or ghost for quieter actions, and danger for destructive actions. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Button](/design/components/button.md) for the complete composition.

## Examples

### Hold to confirm

Shows HoldToConfirmButton in the Button pattern. Use it when composing that part of Button.

Usage fragment · Supply the application values shown below.

```tsx
<HoldToConfirmButton variant="danger" onConfirm={deleteProject}>
  <Trash2 /> Hold to delete
</HoldToConfirmButton>
<HoldToConfirmButton holdDurationMs={2000} onConfirm={publish}>Hold to publish (2s)</HoldToConfirmButton>
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-hover` — Hovered primary fill. (oklch(0.48 0.2065 269.41) / dark oklch(0.68 0.168 269.41))
- `--secondary` — Role: neutral control fill tier, visible on popovers and dialogs. Secondary (neutral) control fill. Dark: one step above popovers, so it still shows in dialogs, sheets and menus. (oklch(0.95 0.0029 75) / dark oklch(0.31 0.007 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.6 0.15 27 / 10%) / dark oklch(0.65 0.15 27 / 18%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control` — Default control height. (2rem)

## Related

- [Link](/design/components/link.md)
- [Menu](/design/components/menu.md)
- [Dialog](/design/components/dialog.md)
- [AlertDialog](/design/components/alert-dialog.md)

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
      "description": "Visual action priority; choose primary for the main action, secondary or ghost for quieter actions, and danger for destructive actions."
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
      "description": "Button height and icon treatment; choose a compact size for dense toolbars and an icon size for icon-only controls."
    },
    "shape": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "pill",
            "control"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "Pill by default. Use control to align shape with form and toolbar controls."
    },
    "reloadDocument": {
      "type": "boolean",
      "description": "With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the\npage unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download\nor a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating,\nunfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a\nbutton."
    },
    "target": {
      "type": "string",
      "description": "Where a `reloadDocument` link opens. `_blank` also adds `rel=\"noopener noreferrer\"` and a screen-reader note that it opens in a new tab. Ignored without `reloadDocument`."
    },
    "rel": {
      "type": "string",
      "description": "Link relationship tokens for a `reloadDocument` link, merged with the `noopener noreferrer` that `target=\"_blank\"` requires. Ignored without `reloadDocument`."
    },
    "download": {
      "anyOf": [
        {
          "type": "boolean",
          "const": false
        },
        {
          "type": "boolean",
          "const": true
        },
        {
          "type": "string"
        }
      ],
      "description": "Download the target as a file; a string suggests the file name. Only for a `reloadDocument` link."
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
      "description": "Content rendered inside the hold to confirm button; provide it when composing its body or slots."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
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

- `hold-to-confirm-button/literal-anatomy` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onConfirm` — Event handlers are not settable props; use component events/actions with an app binding.

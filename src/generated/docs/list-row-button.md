# ListRowButton

> A consistent list row opener with title, summary and metadata.

- Status: **beta**
- Category: Navigation
- Import: `import { ListRowButton } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/list-row-button

An accessible list row opener with consistent wrapping and optional metadata. Separate actions belong beside it.

## When to use

- Open a message, document, template or setting from a list

## When not to use

- Tabular editing: use DataTable

## Keyboard

- Tab focuses the opener
- Enter or Space opens the item

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `ReactNode` |  | Visible title of the list row button; provide it when the item needs a named heading. |
| `asChild` | `boolean` |  | Render the single child (e.g. a Next `<Link>`) with button styles instead of a `<button>`. |
| `data-slot` | `string` |  | Stable slot marker on list row button; set it only when integrating with Kit-owned slot styling. |
| `density` | `"compact" \| "comfortable"` | `"compact"` | Row spacing for the list row button; use compact in dense lists and default or comfortable where space allows. |
| `description` | `ReactNode` |  | Supporting description below the list row button title; provide it when the title needs context. |
| `disabledReason` | `string` |  | With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this reason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a non-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`. |
| `href` | `string` |  | Navigate on press through the Kit router (client-side in Next via NextKitProvider). |
| `leading` | `ReactNode` |  | Content placed before the main label in list row button; use it for an icon, avatar or other identifier. |
| `loading` | `boolean` |  | Shows a spinner, keeps the width, and blocks presses. The button is natively disabled, so it drops keyboard focus; use `pending` for an action the person just started from the keyboard. |
| `meta` | `ReactNode` |  | Metadata shown by list row button; provide it when the row needs a date, owner or status. |
| `onPress` | `(() => void)` |  | React Aria press handler (mouse, touch, keyboard, screen reader). `onClick` works too, keyboard included. |
| `onPressEnd` | `((event: PressEvent) => void)` |  | React Aria press end (release, pointer leaving the button, or key up). |
| `onPressStart` | `((event: PressEvent) => void)` |  | React Aria press start (pointer down, or Space/Enter down). Used by `HoldToConfirmButton`. |
| `pending` | `boolean` |  | An action is in flight. Sets `aria-busy="true"` and `aria-disabled="true"`, shows a spinner before the label, and ignores click, Enter and Space, but never sets `disabled`, so focus stays on the button the person pressed. Replace the label while it is set (for example "Checking outcome…"); the spinner is decorative and adds no name. With an `href` it renders as a non-link `button` and does not navigate. `loading` and `disabled` win over it; no effect with `asChild`. |
| `reloadDocument` | `boolean` |  | With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the page unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download or a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating, unfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a button. It brings `target`, `rel` and `download`, which apply only here: `target="_blank"` also adds `rel="noopener noreferrer"` (merged with your `rel`) and a screen-reader note that it opens in a new tab; `download` (true, or a file name) downloads the target. |
| `selected` | `boolean` |  | Whether list row button represents the current selection; set it from selection state. |
| `shape` | `"button" \| "pill" \| "control"` |  | `button` (default) follows the theme's `radius.button`, `control` matches form fields, `pill` is always round. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "icon-xs" \| "icon-sm" \| "icon" \| "icon-lg"` |  | Button height: a compact size in dense toolbars, an icon size for icon-only buttons. |
| `supporting` | `ReactNode` |  | Supporting text in list row button; provide it when the primary label needs a second line. |
| `trailing` | `ReactNode` |  | Content placed after the main label in list row button; use it for metadata or a secondary control. |
| `unread` | `boolean` |  | Mark list row button as unread; set it when the item has not been seen. |
| `variant` | `"primary" \| "secondary" \| "outline" \| "primary-outline" \| "ghost" \| "quiet" \| "danger" \| "link"` |  | Action priority: primary for the main action, secondary or ghost for quieter ones, danger for destructive ones. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Message and document

Shows message and document with ListRowButton. Use it to open a message, document, template or setting from a list.

Usage fragment · Supply the application values shown below.

```tsx
<ListRowButton title="Customer enquiry" description={excerpt} meta={time} onPress={open} />
```

## Tokens

- `--background-selected` — Selected rows and items. Accent-tinted, translucent. (oklch(0.548 0.205 269.41 / 12%) / dark oklch(0.548 0.205 269.41 / 22%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- [Button](https://kit.revido.co/components/button.md)
- [MessagePreview](https://kit.revido.co/components/message-preview.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `description`, `meta`, `leading`, `trailing`, `supporting`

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
    "data-slot": {
      "type": "string",
      "description": "Stable slot marker on list row button; set it only when integrating with Kit-owned slot styling."
    },
    "title": {
      "x-kit": "node",
      "description": "Visible title of the list row button; provide it when the item needs a named heading."
    },
    "description": {
      "x-kit": "node",
      "description": "Supporting description below the list row button title; provide it when the title needs context."
    },
    "meta": {
      "x-kit": "node",
      "description": "Metadata shown by list row button; provide it when the row needs a date, owner or status."
    },
    "leading": {
      "x-kit": "node",
      "description": "Content placed before the main label in list row button; use it for an icon, avatar or other identifier."
    },
    "trailing": {
      "x-kit": "node",
      "description": "Content placed after the main label in list row button; use it for metadata or a secondary control."
    },
    "supporting": {
      "x-kit": "node",
      "description": "Supporting text in list row button; provide it when the primary label needs a second line."
    },
    "density": {
      "type": "string",
      "enum": [
        "compact",
        "comfortable"
      ],
      "description": "Row spacing for the list row button; use compact in dense lists and default or comfortable where space allows.",
      "default": "compact"
    },
    "selected": {
      "type": "boolean",
      "description": "Whether list row button represents the current selection; set it from selection state."
    },
    "unread": {
      "type": "boolean",
      "description": "Mark list row button as unread; set it when the item has not been seen."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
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
  "x-kit-aria": true,
  "required": [
    "title"
  ]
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

- `list-row-button/message-and-document` — Shows message and document with ListRowButton. Use it to open a message, document, template or setting from a list. (documented: Prop description is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable props; use component events/actions with an app binding.

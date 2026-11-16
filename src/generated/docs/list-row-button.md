# ListRowButton

> A consistent list row opener with title, summary and metadata.

- Status: **beta**
- Category: Navigation
- Import: `import { ListRowButton } from "@revido-llc/kit";`
- Live docs: /design/components/list-row-button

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
| `title` (required) | `ReactNode` |  |  |
| `asChild` | `boolean` |  | Render the single child (e.g. a Next `<Link>`) with button styles instead of a `<button>`. |
| `data-slot` | `string` |  |  |
| `density` | `"compact" \| "comfortable"` | `"compact"` |  |
| `description` | `ReactNode` |  |  |
| `disabledReason` | `string` |  | With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this reason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a non-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`. |
| `href` | `string` |  | Navigate on press through the Kit router (client-side in Next via NextKitProvider). |
| `leading` | `ReactNode` |  |  |
| `loading` | `boolean` |  | Shows a spinner, keeps the width, and blocks presses. |
| `meta` | `ReactNode` |  |  |
| `onPress` | `(() => void)` |  | React Aria press handler (mouse, touch, keyboard, screen reader). `onClick` works too, keyboard included. |
| `onPressEnd` | `((event: PressEvent) => void)` |  | React Aria press end (release, pointer leaving the button, or key up). |
| `onPressStart` | `((event: PressEvent) => void)` |  | React Aria press start (pointer down, or Space/Enter down). Used by `HoldToConfirmButton`. |
| `selected` | `boolean` |  |  |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "icon-xs" \| "icon-sm" \| "icon" \| "icon-lg"` |  |  |
| `supporting` | `ReactNode` |  |  |
| `trailing` | `ReactNode` |  |  |
| `unread` | `boolean` |  |  |
| `variant` | `"primary" \| "secondary" \| "outline" \| "ghost" \| "quiet" \| "danger" \| "link"` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |

## Examples

### Message and document

```tsx
<ListRowButton title="Customer enquiry" description={excerpt} meta={time} onPress={open} />
```

## Tokens

- `--background-selected` — Selected rows and items. Accent-tinted, translucent. (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- [Button](/design/components/button.md)
- [MessagePreview](/design/components/message-preview.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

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
            "ghost",
            "quiet",
            "danger",
            "link"
          ]
        },
        {
          "type": "null"
        }
      ]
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
      ]
    },
    "asChild": {
      "type": "boolean",
      "description": "Render the single child (e.g. a Next `<Link>`) with button styles instead of a `<button>`."
    },
    "href": {
      "type": "string",
      "description": "Navigate on press through the Kit router (client-side in Next via NextKitProvider)."
    },
    "loading": {
      "type": "boolean",
      "description": "Shows a spinner, keeps the width, and blocks presses."
    },
    "disabledReason": {
      "type": "string",
      "description": "With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this\nreason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a\nnon-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`."
    },
    "data-slot": {
      "type": "string"
    },
    "title": {
      "x-kit": "node"
    },
    "description": {
      "x-kit": "node"
    },
    "meta": {
      "x-kit": "node"
    },
    "leading": {
      "x-kit": "node"
    },
    "trailing": {
      "x-kit": "node"
    },
    "supporting": {
      "x-kit": "node"
    },
    "density": {
      "type": "string",
      "enum": [
        "compact",
        "comfortable"
      ],
      "default": "compact"
    },
    "selected": {
      "type": "boolean"
    },
    "unread": {
      "type": "boolean"
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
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

- `list-row-button/message-and-document` — Message and document (documented: Prop description is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable props; use component events/actions with an app binding.

# Tooltip

> Short hint for an icon-only control, optionally with its keyboard shortcut.

- Status: **stable**
- Category: Overlays
- Import: `import { Tooltip } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/tooltip

A short text hint for an icon-only or truncated control, optionally with its
keyboard shortcut. Opens after 500ms of hover or on keyboard focus.

Wrap one trigger. React Aria focus hooks wire native text and links (including router
links that forward DOM props/ref), without adding a button or DOM wrapper.
Not for essential information
or interactive content — tooltips are invisible on touch; use a `Popover`.

## When to use

- Naming icon-only buttons.
- Teaching a keyboard shortcut next to the control.

## When not to use

- Essential information or anything interactive — tooltips don't exist on touch; use Popover.
- Long explanations — use helper text.

## Keyboard

- Focus the trigger — open immediately
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | One trigger: Kit control, clipped text, native link, or a link component forwarding DOM props/ref. |
| `content` (required) | `ReactNode` |  | Short label shown in the tooltip. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `closeDelay` | `number` | `0` | Delay before closing, ms. Default 0. |
| `crossOffset` | `number` |  | Shift the tooltip along the trigger's cross axis, in CSS pixels. |
| `defaultOpen` | `boolean` |  | Initial uncontrolled open for the tooltip; use it when the application does not control subsequent changes. |
| `delay` | `number` | `500` | Hover delay before opening, ms. Default 500 (keyboard focus opens immediately). |
| `isDisabled` | `boolean` |  | Disable interaction with the tooltip; use it when the action is unavailable. |
| `isOpen` | `boolean` |  | Controlled open for the tooltip; provide it when the application owns this state. |
| `onOpenChange` | `((isOpen: boolean) => void)` |  | Receive open changes from the tooltip; use it to synchronize controlled state. |
| `placement` | `Placement` | `"top"` | Default `top`. |
| `shortcut` | `string \| string[]` |  | Keyboard shortcut rendered as keys after the label, e.g. `["⌘", "K"]` or `"E"`. |
| `size` | `"compact" \| "wide"` | `"compact"` | Maximum width from Kit layout tokens. |

## Examples

### Icon buttons

Opens after 500ms of hover, instantly on keyboard focus.

Usage fragment · Supply the application values shown below.

```tsx
<Tooltip content="Search" shortcut={["⌘", "K"]}>
  <Button variant="ghost" size="icon" aria-label="Search"><Search /></Button>
</Tooltip>
```

### What a button will do

Add the detail a short label leaves out, and never hide something people must read.

Usage fragment · Supply the application values shown below.

```tsx
<Tooltip content="Emails the invoice to Harbor Studio">
  <Button>Send</Button>
</Tooltip>
```

### Clipped text and links

Text becomes focusable without an action role. Native or router links must forward DOM props and their ref.

Usage fragment · Supply the application values shown below.

```tsx
<Tooltip content={document.title}><span className="max-w-(--size-step-48) truncate">{document.title}</span></Tooltip>
<Tooltip content="Open document"><Link href={href}>{document.title}</Link></Tooltip>
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `radius-sm`
- `z-tooltip`

## Related

- [Kbd](https://kit.revido.co/components/kbd.md)
- [Button](https://kit.revido.co/components/button.md)
- [Popover](https://kit.revido.co/components/popover.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`, `content`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node",
      "description": "One trigger: Kit control, clipped text, native link, or a link component forwarding DOM props/ref."
    },
    "content": {
      "x-kit": "node",
      "description": "Short label shown in the tooltip."
    },
    "shortcut": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      ],
      "description": "Keyboard shortcut rendered as keys after the label, e.g. `[\"⌘\", \"K\"]` or `\"E\"`."
    },
    "size": {
      "type": "string",
      "enum": [
        "compact",
        "wide"
      ],
      "description": "Maximum width from Kit layout tokens.",
      "default": "compact"
    },
    "placement": {
      "type": "string",
      "enum": [
        "bottom",
        "bottom left",
        "bottom right",
        "bottom start",
        "bottom end",
        "top",
        "top left",
        "top right",
        "top start",
        "top end",
        "left",
        "left top",
        "left bottom",
        "start",
        "start top",
        "start bottom",
        "right",
        "right top",
        "right bottom",
        "end",
        "end top",
        "end bottom"
      ],
      "description": "Default `top`.",
      "default": "top"
    },
    "crossOffset": {
      "type": "number",
      "description": "Shift the tooltip along the trigger's cross axis, in CSS pixels."
    },
    "delay": {
      "type": "number",
      "description": "Hover delay before opening, ms. Default 500 (keyboard focus opens immediately).",
      "default": 500
    },
    "closeDelay": {
      "type": "number",
      "description": "Delay before closing, ms. Default 0.",
      "default": 0
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disable interaction with the tooltip; use it when the action is unavailable."
    },
    "isOpen": {
      "type": "boolean",
      "description": "Controlled open for the tooltip; provide it when the application owns this state."
    },
    "defaultOpen": {
      "type": "boolean",
      "description": "Initial uncontrolled open for the tooltip; use it when the application does not control subsequent changes."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "children",
    "content"
  ]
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
  }
]
```

## Candidates

- `tooltip/what-a-button-will-do` — Add the detail a short label leaves out, and never hide something people must read.

## Unsupported props

- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

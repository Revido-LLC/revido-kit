# ContextMenu

> A `Menu` opened at the pointer by right-click.

- Status: **stable**
- Category: Overlays
- Import: `import { ContextMenu } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/context-menu

A `Menu` opened at the pointer by right-click. Pair with `useContextMenu()`:
spread `triggerProps` on the target and `menuProps` here.

Always mirror its actions in a visible "more" `Menu` — context menus are
undiscoverable and absent on touch.

## When to use

- Use ContextMenu in Menu.

## When not to use

- Use Menu for the full pattern.

## Keyboard

- Enter / Space / ArrowDown on the trigger — open
- ArrowUp / ArrowDown — move
- ArrowRight — open submenu
- Type a letter — jump to item
- Enter — run
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onClose` (required) | `() => void` |  | Handle close from the context menu; provide it when the application needs to respond to that interaction. |
| `position` (required) | `Point \| null` |  | Where to open (from `useContextMenu().menuProps`); `null` = closed. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `autoFocus` | `boolean \| FocusStrategy` |  | Where the focus should be set. |
| `children` | `ReactNode \| ((item: T) => ReactNode)` |  | The contents of the collection. |
| `defaultSelectedKeys` | `"all" \| Iterable<Key>` |  | The initial selected keys in the collection (uncontrolled). |
| `dependencies` | `readonly any[]` |  | Values that should invalidate the item cache when using dynamic collections. |
| `disabledKeys` | `Iterable<Key>` |  | The item keys that are disabled. These items cannot be selected, focused, or otherwise interacted with. |
| `disallowEmptySelection` | `boolean` |  | Whether the collection allows empty selection. |
| `escapeKeyBehavior` | `"clearSelection" \| "none"` | `'clearSelection'` | Whether pressing the escape key should clear selection in the menu or not. Most experiences should not modify this option as it eliminates a keyboard user's ability to easily clear selection. Only use if the escape key is being handled externally or should not trigger selection clearing contextually. |
| `items` | `Iterable<T>` |  | Item objects in the collection. |
| `onAction` | `((key: Key, value: T) => void)` |  | Handler that is called when an item is selected. |
| `render` | `DOMRenderFunction<"div", MenuRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `renderEmptyState` | `(() => ReactNode)` |  | Provides content to display when there are no items in the menu. |
| `selectedKeys` | `"all" \| Iterable<Key>` |  | The currently selected keys in the collection (controlled). |
| `selectionMode` | `SelectionMode` |  | The type of selection that is allowed in the collection. |
| `shouldCloseOnSelect` | `boolean` |  | Whether the menu should close when the menu item is selected. |
| `shouldFocusWrap` | `boolean` |  | Whether keyboard navigation is circular. |

See [Menu](https://kit.revido.co/components/menu.md) for the complete composition.

## Examples

### Context menu

Shows ContextMenu in the Menu pattern. Use it when composing that part of Menu.

Usage fragment · Supply the application values shown below.

```tsx
const menu = useContextMenu();
<div {...menu.triggerProps}>…</div>
<ContextMenu {...menu.menuProps} onAction={run}>
  <MenuItem id="open">Open</MenuItem>
</ContextMenu>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.6 0.15 27 / 10%) / dark oklch(0.65 0.15 27 / 18%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `z-popover`

## Related

- [Button](https://kit.revido.co/components/button.md)
- [Command](https://kit.revido.co/components/command.md)
- [Popover](https://kit.revido.co/components/popover.md)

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
    "position": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "x": {
              "type": "number"
            },
            "y": {
              "type": "number"
            }
          },
          "required": [
            "x",
            "y"
          ],
          "additionalProperties": false
        },
        {
          "type": "null"
        }
      ],
      "description": "Where to open (from `useContextMenu().menuProps`); `null` = closed."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "selectionMode": {
      "type": "string",
      "enum": [
        "none",
        "single",
        "multiple"
      ]
    },
    "selectedKeys": {
      "$ref": "#/definitions/shared1"
    },
    "defaultSelectedKeys": {
      "$ref": "#/definitions/shared1"
    },
    "children": {
      "anyOf": [
        {
          "x-kit": "node"
        },
        {
          "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
        }
      ]
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "position"
  ],
  "definitions": {
    "shared1": {
      "anyOf": [
        {
          "type": "string",
          "const": "all"
        },
        {
          "x-kit-unsupported": "Iterable is a runtime collection; supply a JSON array or object binding."
        }
      ]
    }
  }
}
```

### Events

```json
[
  {
    "name": "onClose",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onSelectionChange",
    "payload": {
      "anyOf": [
        {
          "type": "string",
          "const": "all"
        },
        {
          "x-kit-unsupported": "Set is a runtime collection; supply a JSON array or object binding."
        }
      ]
    }
  }
]
```

## Candidates

- `context-menu/menu-at-a-set-position` — Pass viewport coordinates to open the menu from your own event, such as a click on a canvas; null closes it.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onClose` — Event handlers are not settable props; use component events/actions with an app binding.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `children` — Function/render prop requires application code; it is not a literal or binding.

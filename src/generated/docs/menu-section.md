# MenuSection

> Groups related items under an optional heading.

- Status: **stable**
- Category: Overlays
- Import: `import { MenuSection } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/menu-section

Groups related items under an optional heading. Selection can be set per section.

## When to use

- Use MenuSection in Menu.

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
| `children` | `ReactNode` |  | Static `MenuItem`s (for dynamic lists, map them yourself). |
| `title` | `ReactNode` |  | Small uppercase heading for the group. |
| `className` | `string` | `'react-aria-MenuSection'` | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `defaultSelectedKeys` | `"all" \| Iterable<Key>` |  | The initial selected keys in the collection (uncontrolled). |
| `dependencies` | `readonly any[]` |  | Values that should invalidate the item cache when using dynamic collections. |
| `disallowEmptySelection` | `boolean` |  | Whether the collection allows empty selection. |
| `render` | `DOMRenderFunction<"section", undefined>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `selectedKeys` | `"all" \| Iterable<Key>` |  | The currently selected keys in the collection (controlled). |
| `selectionMode` | `SelectionMode` |  | The type of selection that is allowed in the collection. |
| `shouldCloseOnSelect` | `boolean` |  | Whether the menu should close when the menu item is selected. |
| `value` | `T` |  | The object value that this section represents. When using dynamic collections, this is set automatically. |

See [Menu](https://kit.revido.co/components/menu.md) for the complete composition.

## Examples

### Selection

Shows MenuSection in the Menu pattern. Use it when composing that part of Menu.

Usage fragment · Supply the application values shown below.

```tsx
<Menu aria-label="Display options">
  <MenuSection title="Group by" selectionMode="single" selectedKeys={groupBy} onSelectionChange={setGroupBy}>
    <MenuItem id="status">Status</MenuItem>
  </MenuSection>
</Menu>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.6 0.15 27 / 10%) / dark oklch(0.65 0.15 27 / 18%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `z-popover`

## Related

- [Button](https://kit.revido.co/components/button.md)
- [Command](https://kit.revido.co/components/command.md)
- [Popover](https://kit.revido.co/components/popover.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`, `title`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node",
      "description": "Static `MenuItem`s (for dynamic lists, map them yourself)."
    },
    "title": {
      "x-kit": "node",
      "description": "Small uppercase heading for the group."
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
    "id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        }
      ]
    },
    "value": {
      "x-kit-unsupported": "Unresolved generic T requires an app binding."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape.",
      "default": "react-aria-MenuSection"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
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

- `menu-section/actions-with-a-submenu` — Keep everyday actions at the top and move a set of choices into a submenu.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `value` — Unresolved generic T requires an app binding.

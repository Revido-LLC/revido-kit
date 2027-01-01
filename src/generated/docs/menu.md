# Menu

> Actions or options in a popover: icons, shortcuts, destructive items, sections, submenus, check/radio selection.

- Status: **stable**
- Category: Overlays
- Import: `import { Menu, MenuTrigger, MenuItem, MenuSection, MenuSeparator, SubmenuTrigger, ContextMenu, useContextMenu } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/menu

A list of actions or options in a popover: row actions, "more" buttons,
display options. Items support a leading icon, a trailing shortcut,
danger tone, sections, separators, submenus and single/multiple
selection (`selectionMode`).

Use inside `MenuTrigger` (or `SubmenuTrigger`). It brings its own popover; inside a
`Popover` of yours it is only the list, and that popover owns size and placement. For right-click menus use
`ContextMenu`. Not for choosing a form value (use Select/ComboBox) or for
navigation lists (use links).

## When to use

- Row and record actions behind a "more" button.
- Display options (group by, visible properties) with selection.
- Right-click menus via ContextMenu — always mirrored in a visible menu.
- Menu sections own item insets; separators span the menu width without margins.

## When not to use

- Choosing a form value — use Select or ComboBox.
- Searching many commands — use Command.
- Navigation between pages — use links.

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
| `className` | `string` |  | Classes for the popover surface. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `inline` | `boolean` | `false` | Draws the menu open in the page where you write it, for docs, previews and tests. It covers nothing and does not take the focus. Use it without a trigger. `isOpen={false}` hides it, and choosing an item calls `onOpenChange`. |
| `isOpen` | `boolean` |  | Controlled visibility when using a custom trigger instead of MenuTrigger. |
| `offset` | `number` |  | Distance from the trigger in px. Default 6. |
| `onOpenChange` | `((isOpen: boolean) => void)` |  | Visibility changes for a custom trigger (Escape, outside press, dismissal). |
| `placement` | `Placement` |  | Popover placement relative to the trigger. Default `bottom start`. |
| `size` | `"auto" \| "compact" \| "lg" \| "md" \| "sm" \| "xl" \| "xs"` | `"auto"` | Width from Kit layout tokens; auto follows content. |
| `triggerRef` | `RefObject<Element>` |  | Anchor for a custom trigger, such as the overflow segment in a TabList. |
| `autoFocus` | `boolean \| FocusStrategy` |  | Where the focus should be set. |
| `children` | `ReactNode \| ((item: T) => ReactNode)` |  | The contents of the collection. |
| `defaultSelectedKeys` | `"all" \| Iterable<Key>` |  | The initial selected keys in the collection (uncontrolled). |
| `dependencies` | `readonly any[]` |  | Values that should invalidate the item cache when using dynamic collections. |
| `disabledKeys` | `Iterable<Key>` |  | The item keys that are disabled. These items cannot be selected, focused, or otherwise interacted with. |
| `disallowEmptySelection` | `boolean` |  | Whether the collection allows empty selection. |
| `escapeKeyBehavior` | `"clearSelection" \| "none"` | `'clearSelection'` | Whether pressing the escape key should clear selection in the menu or not. Most experiences should not modify this option as it eliminates a keyboard user's ability to easily clear selection. Only use if the escape key is being handled externally or should not trigger selection clearing contextually. |
| `items` | `Iterable<T>` |  | Item objects in the collection. |
| `onAction` | `((key: Key, value: T) => void)` |  | Handler that is called when an item is selected. |
| `onClose` | `(() => void)` |  | Handler that is called when the menu should close after selecting an item. |
| `render` | `DOMRenderFunction<"div", MenuRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `renderEmptyState` | `(() => ReactNode)` |  | Provides content to display when there are no items in the menu. |
| `selectedKeys` | `"all" \| Iterable<Key>` |  | The currently selected keys in the collection (controlled). |
| `selectionMode` | `SelectionMode` |  | The type of selection that is allowed in the collection. |
| `shouldCloseOnSelect` | `boolean` |  | Whether the menu should close when the menu item is selected. |
| `shouldFocusWrap` | `boolean` |  | Whether keyboard navigation is circular. |

## Examples

### Row actions

Leading icons, trailing shortcuts, destructive last and separated.

Usage fragment · Supply the application values shown below.

```tsx
<MenuTrigger>
  <Button variant="ghost" size="icon" aria-label="More actions"><Ellipsis /></Button>
  <Menu onAction={(key) => run(key)}>
    <MenuItem id="edit" leading={{ kind: "icon", icon: <Pencil /> }} shortcut="E">Edit</MenuItem>
    <SubmenuTrigger>
      <MenuItem>Move to</MenuItem>
      <Menu>…</Menu>
    </SubmenuTrigger>
    <MenuSeparator />
    <MenuItem id="delete" leading={{ kind: "icon", icon: <Trash2 /> }} tone="danger">Delete</MenuItem>
  </Menu>
</MenuTrigger>
```

### Icon labels

Use `leading` for shared option icons. Rich children also stay on one line and keep text truncation.

Usage fragment · Supply the application values shown below.

```tsx
<MenuItem leading={{ kind: "icon", icon: <Pencil /> }}>Edit</MenuItem>
<MenuItem leading={{ kind: "icon", icon: <Copy /> }}>Copy link</MenuItem>
```

### Selection

Single selection uses a trailing check; multiple selection uses a leading checkbox, per section.

Usage fragment · Supply the application values shown below.

```tsx
<Menu aria-label="Display options">
  <MenuSection title="Group by" selectionMode="single" selectedKeys={groupBy} onSelectionChange={setGroupBy}>
    <MenuItem id="status">Status</MenuItem>
  </MenuSection>
</Menu>
```

### Context menu

Right-click the card. Mirror these actions in a visible menu.

Usage fragment · Supply the application values shown below.

```tsx
const menu = useContextMenu();
<div {...menu.triggerProps}>…</div>
<ContextMenu {...menu.menuProps} onAction={run}>
  <MenuItem id="open">Open</MenuItem>
</ContextMenu>
```

### Actions with a submenu

Keep everyday actions at the top and move a set of choices into a submenu.

Usage fragment · Supply the application values shown below.

```tsx
<MenuTrigger>
  <Button variant="outline">Project actions</Button>
  <Menu aria-label="Project actions">
    <MenuSection title="Client portal">
      <MenuItem id="rename">Rename</MenuItem>
    </MenuSection>
    <MenuSeparator />
    <SubmenuTrigger>
      <MenuItem id="status">Change status</MenuItem>
      <Menu aria-label="Change status">
        <MenuItem id="active">Active</MenuItem>
        <MenuItem id="on-hold">On hold</MenuItem>
      </Menu>
    </SubmenuTrigger>
  </Menu>
</MenuTrigger>
```

### Menu at a set position

Pass viewport coordinates to open the menu from your own event, such as a click on a canvas; null closes it.

Usage fragment · Supply the application values shown below.

```tsx
<ContextMenu position={{ x: 240, y: 160 }}>
  <MenuItem id="open">Open task</MenuItem>
  <MenuItem id="copy">Copy link</MenuItem>
</ContextMenu>
```

### Open in the page

`inline` draws the menu where you write it, for docs, previews and tests. Nothing opens, and it does not take the focus.

Usage fragment · Supply the application values shown below.

```tsx
<Menu inline size="xs" aria-label="Task actions">
  <MenuItem id="open">Open task</MenuItem>
  <MenuItem id="copy" shortcut="⌘L">Copy link</MenuItem>
  <MenuSeparator />
  <MenuItem id="delete" tone="danger">Delete</MenuItem>
</Menu>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.68 0.15 27 / 12%) / dark oklch(0.65 0.15 27 / 18%))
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
    "size": {
      "type": "string",
      "enum": [
        "auto",
        "compact",
        "lg",
        "md",
        "sm",
        "xl",
        "xs"
      ],
      "description": "Width from Kit layout tokens; auto follows content.",
      "default": "auto"
    },
    "triggerRef": {
      "x-kit-unsupported": "React refs point to mounted objects; wire them in the app.",
      "description": "Anchor for a custom trigger, such as the overflow segment in a TabList."
    },
    "isOpen": {
      "type": "boolean",
      "description": "Controlled visibility when using a custom trigger instead of MenuTrigger."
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
      "description": "Popover placement relative to the trigger. Default `bottom start`."
    },
    "offset": {
      "type": "number",
      "description": "Distance from the trigger in px. Default 6."
    },
    "inline": {
      "type": "boolean",
      "description": "Draws the menu open in the page where you write it, for docs, previews and tests. It covers nothing and does not take\nthe focus. Use it without a trigger. `isOpen={false}` hides it, and choosing an item calls `onOpenChange`.",
      "default": false
    },
    "className": {
      "type": "string",
      "description": "Classes for the popover surface. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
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
          "x-kit-unsupported": "Function or render prop; needs app code."
        }
      ]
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
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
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

- `menu/actions-with-a-submenu` — Keep everyday actions at the top and move a set of choices into a submenu.
- `menu/open-in-the-page` — `inline` draws the menu where you write it, for docs, previews and tests. Nothing opens, and it does not take the focus.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `triggerRef` — React refs point to mounted objects; wire them in the app.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `selectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `defaultSelectedKeys` — Iterable is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange.payload` — Set is a runtime collection; supply a JSON array or object binding.
- `onSelectionChange` — Event handler; use component events/actions with an app binding.
- `children` — Function or render prop; needs app code.

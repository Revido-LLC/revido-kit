# Kbd

> Keycap for showing keyboard shortcuts; KbdGroup renders a platform-aware shortcut.

- Status: **stable**
- Category: Data display
- Import: `import { Kbd, KbdGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/kbd

A single keycap (`<kbd>`): 11px medium text on a sunken, bordered chip.

Use in tooltips, menus and help to show a key. For a whole shortcut use
KbdGroup with `shortcut="mod+k"` (platform-aware). Not for code — use
`<code>`.

## When to use

- Shortcuts in tooltips, menus, the command palette and the ? help sheet.

## When not to use

- Code or values — use `<code>`.
- Primary instructions — shortcuts are an accelerator, not the only way.

## Keyboard

- The shortcut label displays keys but does not register them; the owning control handles keyboard input.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Shortcuts

`mod` is ⌘ on mac and Ctrl elsewhere.

Usage fragment · Supply the application values shown below.

```tsx
<KbdGroup shortcut="mod+k" />
```

### Single keys

Shows single keys with Kbd. Use it for shortcuts in tooltips, menus, the command palette and the ? help sheet.

Usage fragment · Supply the application values shown below.

```tsx
<Kbd>J</Kbd> <Kbd>K</Kbd>
```

### In a menu item

Shows in a menu item with Kbd. Use it for shortcuts in tooltips, menus, the command palette and the ? help sheet.

Usage fragment · Supply the application values shown below.

```tsx
<span>Search</span>
<KbdGroup shortcut="mod+k" />
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- [Tooltip](https://kit.revido.co/components/tooltip.md)
- [Menu](https://kit.revido.co/components/menu.md)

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
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `kbd/single-keys#j` — Shows single keys with Kbd. Use it for shortcuts in tooltips, menus, the command palette and the ? help sheet.
- `kbd/single-keys#k` — Shows single keys with Kbd. Use it for shortcuts in tooltips, menus, the command palette and the ? help sheet.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

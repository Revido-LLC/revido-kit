# SubmenuTrigger

> Nests a `Menu`: the first child is the `MenuItem` that opens it (a chevron is
added automatically), the second the nested `Menu`.

- Status: **stable**
- Category: Overlays
- Import: `import { SubmenuTrigger } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/submenu-trigger

Nests a `Menu`: the first child is the `MenuItem` that opens it (a chevron is
added automatically), the second the nested `Menu`.

## When to use

- Use SubmenuTrigger in Menu.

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
| `children` (required) | `ReactElement<unknown, JSXElementConstructor<any> \| string>[]` |  | The contents of the SubmenuTrigger. The first child should be an Item (the trigger) and the second child should be the Popover (for the submenu). |
| `delay` | `number` | `200` | The delay time in milliseconds for the submenu to appear after hovering over the trigger. |

See [Menu](https://kit.revido.co/components/menu.md) for the complete composition.

## Examples

### Row actions

Shows SubmenuTrigger in the Menu pattern. Use it when composing that part of Menu.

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
    "children": {
      "type": "array",
      "items": {
        "x-kit": "node"
      }
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ]
}
```

## Candidates

- `submenu-trigger/actions-with-a-submenu` — Keep everyday actions at the top and move a set of choices into a submenu.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

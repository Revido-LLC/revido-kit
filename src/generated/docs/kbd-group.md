# KbdGroup

> A row of keycaps for a shortcut.

- Status: **stable**
- Category: Data display
- Import: `import { KbdGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/kbd-group

A row of keycaps for a shortcut. Pass `shortcut` for platform-aware keys
(⌘ on mac, Ctrl elsewhere — hydration-safe), or Kbd children.

## When to use

- Use KbdGroup in Kbd.

## When not to use

- Use Kbd for the full pattern.

## Keyboard

- The shortcut label displays keys but does not register them; the owning control handles keyboard input.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `shortcut` | `string` |  | Render this shortcut as one keycap per key, e.g. `"mod+shift+p"`. Children are used otherwise. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Kbd](https://kit.revido.co/components/kbd.md) for the complete composition.

## Examples

### Palette dialog

Shows KbdGroup in the Kbd pattern. Use it when composing that part of Kbd.

Usage fragment · Supply the application values shown below.

```tsx
const [open, setOpen] = useState(false);
useShortcut("mod+k", () => setOpen((o) => !o));

<Button variant="outline" onPress={() => setOpen(true)}>
  Search <KbdGroup shortcut="mod+k" />
</Button>
<CommandDialog isOpen={open} onOpenChange={setOpen} label="Search">
  <CommandInput placeholder="Type a command or search…" />
  <CommandList>
    <CommandEmpty>No results.</CommandEmpty>
    <CommandGroup heading="Navigate">
      <CommandItem onSelect={() => router.push("/projects")}>Projects</CommandItem>
    </CommandGroup>
  </CommandList>
</CommandDialog>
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
    "shortcut": {
      "type": "string",
      "description": "Render this shortcut as one keycap per key, e.g. `\"mod+shift+p\"`. Children are used otherwise."
    },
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

- `kbd-group/shortcuts` — `mod` is ⌘ on mac and Ctrl elsewhere.
- `kbd-group/in-a-menu-item#kbd-group` — Shows in a menu item with Kbd. Use it for shortcuts in tooltips, menus, the command palette and the ? help sheet.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

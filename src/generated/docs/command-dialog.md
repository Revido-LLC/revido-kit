# CommandDialog

> The ⌘K palette: a `Command` in a `Dialog` (`width`), top-aligned at 15vh.

- Status: **stable**
- Category: Navigation
- Import: `import { CommandDialog } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/command-dialog

The ⌘K palette: a `Command` in a `Dialog` (`width`), top-aligned at 15vh.
Bind the shortcut in the app (`useShortcut("mod+k", () => setOpen(true))`),
put a `CommandInput` (it autofocuses) and a `CommandList` inside. Items
close the palette when selected (`closeOnSelect`); search resets each time
it opens. It opens and closes without animation.

## When to use

- Use CommandDialog in Command.

## When not to use

- Use Command for the full pattern.

## Keyboard

- Type — filter (items also match their keywords)
- ArrowUp / ArrowDown (or Ctrl+N / Ctrl+P) — move
- Home / End — first / last item
- Enter — run the highlighted item
- Escape — close the dialog

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  | The `Command` content: input, list and groups. |
| `defaultOpen` | `boolean` |  | Starts open, when uncontrolled. |
| `isOpen` | `boolean` |  | Open state, when the app controls it. |
| `label` | `string` |  | Accessible name of the dialog and the search. Default "Command palette". |
| `onOpenChange` | `((isOpen: boolean) => void)` |  | Called when it opens or closes. |
| `preview` | `ReactNode` |  | Shown beside the list on screens of 768px and wider, such as details of the marked item: follow it with `value` and `onValueChange`. Pass `null` while there is nothing to show, so the list keeps its place. Smaller screens show only the list, so nothing may be found here alone. |
| `size` | `CommandSize` | `"md"` | Height of the results list. `lg` grows to 60% of the viewport for palettes with many groups. |
| `width` | `"md" \| "lg" \| "xl"` | `` "md", or "xl" with a `preview` `` | Width of the palette, like the sizes of `Dialog`: md 520 · lg 640 · xl 800. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

See [Command](https://kit.revido.co/components/command.md) for the complete composition.

## Examples

### Palette dialog

Shows CommandDialog in the Command pattern. Use it when composing that part of Command.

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

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))

## Related

- [Menu](https://kit.revido.co/components/menu.md)
- [Dialog](https://kit.revido.co/components/dialog.md)
- [ComboBox](https://kit.revido.co/components/combo-box.md)
- [Kbd](https://kit.revido.co/components/kbd.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`, `preview`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node",
      "description": "The `Command` content: input, list and groups."
    },
    "isOpen": {
      "type": "boolean",
      "description": "Open state, when the app controls it."
    },
    "defaultOpen": {
      "type": "boolean",
      "description": "Starts open, when uncontrolled."
    },
    "label": {
      "type": "string",
      "description": "Accessible name of the dialog and the search. Default \"Command palette\"."
    },
    "size": {
      "type": "string",
      "enum": [
        "md",
        "lg"
      ],
      "description": "Height of the results list. `lg` grows to 60% of the viewport for palettes with many groups.",
      "default": "md"
    },
    "width": {
      "type": "string",
      "enum": [
        "md",
        "lg",
        "xl"
      ],
      "description": "Width of the palette, like the sizes of `Dialog`: md 520 · lg 640 · xl 800."
    },
    "preview": {
      "x-kit": "node",
      "description": "Shown beside the list on screens of 768px and wider, such as details of the marked item: follow it with `value` and\n`onValueChange`. Pass `null` while there is nothing to show, so the list keeps its place. Smaller screens show only\nthe list, so nothing may be found here alone."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "value": {
      "type": "string"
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
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  },
  {
    "name": "onValueChange",
    "payload": {
      "type": "string"
    }
  }
]
```

## Candidates

- `command-dialog/client-search-dialog` — Wrap it in a DialogTrigger when a visible button opens the search.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `onValueChange` — Event handler; use component events/actions with an app binding.

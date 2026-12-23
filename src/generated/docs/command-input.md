# CommandInput

> The search field (36px row with a search icon).

- Status: **stable**
- Category: Navigation
- Import: `import { CommandInput } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/command-input

The search field (36px row with a search icon). Autofocuses inside `CommandDialog`.

## When to use

- Use CommandInput in Command.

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
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Command](https://kit.revido.co/components/command.md) for the complete composition.

## Examples

### Inline

Shows CommandInput in the Command pattern. Use it when composing that part of Command.

Usage fragment · Supply the application values shown below.

```tsx
<Command label="Commands">
  <CommandInput placeholder="Type a command or search…" />
  <CommandList>
    <CommandEmpty>No results.</CommandEmpty>
    <CommandGroup heading="Navigate">
      <CommandItem
        leading={{ kind: "icon", icon: <FolderKanban /> }}
        shortcut="G P"
        keywords={["work", "tasks"]}
        onSelect={() => router.push("/projects")}
      >
        Projects
      </CommandItem>
    </CommandGroup>
  </CommandList>
</Command>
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

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node"
    },
    "defaultChecked": {
      "type": "boolean"
    },
    "defaultValue": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        },
        {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      ]
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "rel": {
      "type": "string"
    },
    "checked": {
      "type": "boolean"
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
    "readOnly": {
      "type": "boolean"
    },
    "required": {
      "type": "boolean"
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
    "name": "onValueChange",
    "payload": {
      "type": "string"
    }
  }
]
```

## Candidates

- `command-input/commands-while-loading` — Show the commands you have, with a loading row for results still on their way.
- `command-input/client-search-dialog` — Wrap it in a DialogTrigger when a visible button opens the search.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onValueChange` — Event handlers are not settable props; use component events/actions with an app binding.

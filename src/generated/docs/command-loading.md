# CommandLoading

> Shown while results load (async search); put it in the list.

- Status: **stable**
- Category: Navigation
- Import: `import { CommandLoading } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/command-loading

Shown while results load (async search); put it in the list. A listbox may only contain options and groups, so this is
plain text there rather than a `progressbar`.

## When to use

- Use CommandLoading in Command.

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
| `label` | `string` |  | Text shown when there are no children; defaults to the localized "Loading…" message. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Command](https://kit.revido.co/components/command.md) for the complete composition.

## Examples

### Your own filtering

Shows CommandLoading in the Command pattern. Use it when composing that part of Command.

Usage fragment · Supply the application values shown below.

```tsx
<Command label="Search" shouldFilter={false}>
  <CommandInput value={query} onValueChange={setQuery} placeholder="Search projects…" />
  <CommandList>
    {isLoading ? <CommandLoading>Searching…</CommandLoading> : null}
    {!isLoading && <CommandEmpty>No projects match.</CommandEmpty>}
    {results.map((p) => (
      <CommandItem key={p.id} value={p.id} onSelect={() => open(p)}>{p.name}</CommandItem>
    ))}
  </CommandList>
</Command>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))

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
    "label": {
      "type": "string",
      "description": "Text shown when there are no children; defaults to the localized \"Loading…\" message."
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

- `command-loading/commands-while-loading` — Show the commands you have, with a loading row for results still on their way.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

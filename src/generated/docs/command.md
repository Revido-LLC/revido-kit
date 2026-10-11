# Command

> Searchable action list (cmdk) and the ⌘K palette (CommandDialog).

- Status: **stable**
- Category: Navigation
- Import: `import { Command, CommandDialog, CommandInput, CommandList, CommandGroup, CommandItem, CommandEmpty, CommandSeparator } from "@revido-llc/kit";`
- Live docs: /design/components/command

A searchable list of actions (cmdk): type to filter, arrows to move, Enter
to run. The building block of the ⌘K palette and inline "jump to" pickers.

Compose `CommandInput`, `CommandList`, `CommandGroup`, `CommandItem`,
`CommandEmpty`, `CommandSeparator`; use `CommandDialog` for the modal
palette. Not for choosing a form value (use ComboBox) or short action lists
(use `Menu`).

## When to use

- The global ⌘K palette.
- "Jump to" and "move to" pickers over many targets.

## When not to use

- Choosing a form value — use ComboBox.
- A handful of actions — use Menu.

## Keyboard

- Type — filter
- ArrowUp / ArrowDown — move
- Enter — run
- Escape — close the dialog

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  |  |
| `className` | `string` |  |  |

## Examples

### Inline

```tsx
<Command label="Commands">
  <CommandInput placeholder="Search…" />
  <CommandList>
    <CommandEmpty>No results.</CommandEmpty>
    <CommandGroup heading="Navigate">
      <CommandItem icon={<FolderKanban />} shortcut="G P" onSelect={() => go("/projects")}>Projects</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>
```

### Palette dialog

Medium dialog, top-aligned at 15vh; the input takes focus.

```tsx
<CommandDialog isOpen={open} onOpenChange={setOpen}>
  <CommandInput placeholder="Type a command or search…" />
  <CommandList>…</CommandList>
</CommandDialog>
```

## Tokens

- `--popover` — Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))

## Related

- [Menu](/design/components/menu.md)
- [Dialog](/design/components/dialog.md)
- [Kbd](/design/components/kbd.md)

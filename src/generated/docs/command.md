# Command

> Searchable action list (cmdk) and the ⌘K palette (CommandDialog).

- Status: **stable**
- Category: Navigation
- Import: `import { Command, CommandDialog, CommandInput, CommandList, CommandGroup, CommandItem, CommandLoading, CommandEmpty, CommandSeparator } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/command

A searchable list of actions (cmdk): type to filter, arrows to move, Enter
to run. The building block of the ⌘K palette and inline "jump to" pickers.

Compose `CommandInput`, `CommandList`, `CommandGroup`, `CommandItem`,
`CommandEmpty`, `CommandSeparator`; use `CommandDialog` for the modal
palette. Not for choosing a form value (use ComboBox) or short action lists
(use `Menu`).

## When to use

- The global ⌘K palette (open it with `useShortcut("mod+k")`).
- "Jump to" and "move to" pickers over many targets.
- Groups own their horizontal inset so separators span the list width without margins.

## When not to use

- Choosing a form value — use ComboBox.
- A handful of actions — use Menu.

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
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### Inline

A "jump to" picker in the page. Groups, keywords, shortcut hints and the empty state; the list scrolls inside itself.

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

### Palette dialog

Medium dialog (`width` makes it wider), top-aligned at 15vh; the input takes focus, Enter runs the item and the palette closes. Bind ⌘K / Ctrl+K with `useShortcut` as in the code (the kit.revido.co search does); the live demo leaves it unbound so it does not fight the site search.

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

### Your own filtering

`shouldFilter={false}` when results come from a server or a custom ranking: control the input with `value` / `onValueChange` and render only the matches. `CommandLoading` covers the wait; `CommandEmpty` still shows when nothing is rendered.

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

### Commands while loading

Show the commands you have, with a loading row for results still on their way.

Usage fragment · Supply the application values shown below.

```tsx
<Command>
  <CommandInput />
  <CommandList>
    <CommandEmpty>No matching commands.</CommandEmpty>
    <CommandGroup>
      <CommandItem value="new-project">New project</CommandItem>
      <CommandItem value="invite">Invite a teammate</CommandItem>
    </CommandGroup>
    <CommandSeparator />
    <CommandLoading label="Loading recent projects" />
  </CommandList>
</Command>
```

### Client search dialog

Wrap it in a DialogTrigger when a visible button opens the search.

Usage fragment · Supply the application values shown below.

```tsx
<DialogTrigger>
  <Button variant="outline">Find a client</Button>
  <CommandDialog label="Find a client">
    <CommandInput />
    <CommandList>
      <CommandItem value="harbor-studio">Harbor Studio</CommandItem>
      <CommandItem value="fernwood">Fernwood</CommandItem>
    </CommandList>
  </CommandDialog>
</DialogTrigger>
```

### Palette with a preview

`preview` stands beside the list on wide screens and shows more about the marked item, which `value` and `onValueChange` follow. Smaller screens show only the list.

Usage fragment · Supply the application values shown below.

```tsx
const [marked, setMarked] = useState("");
const project = projects.find(({ name }) => name === marked);

<CommandDialog
  isOpen={open}
  onOpenChange={setOpen}
  label="Find a project"
  value={marked}
  onValueChange={setMarked}
  preview={project ? <p>{project.about}</p> : null}
>
  <CommandInput placeholder="Search projects…" />
  <CommandList>
    <CommandEmpty>No projects match.</CommandEmpty>
    {projects.map(({ name }) => <CommandItem key={name} value={name}>{name}</CommandItem>)}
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
    "name": "onValueChange",
    "payload": {
      "type": "string"
    }
  }
]
```

## Candidates

- `command/commands-while-loading` — Show the commands you have, with a loading row for results still on their way.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onValueChange` — Event handler; use component events/actions with an app binding.

# CommandItem

> One result.

- Status: **stable**
- Category: Navigation
- Import: `import { CommandItem } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/command-item

One result. `onSelect` runs on click or Enter; `keywords` widen matching.

## When to use

- Use CommandItem in Command.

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
| `closeOnSelect` | `boolean` | `true` | Inside `CommandDialog`: close the palette after `onSelect` runs (default true, like every ⌘K palette). Pass `false` for an item that drills into more choices. |
| `description` | `ReactNode` |  | Supporting line below the text. |
| `disabledReason` | `string` |  | Why the option cannot be chosen; shown below the text. |
| `isSelected` | `boolean` |  | Shows the option as selected. |
| `leading` | `LeadingVisual` |  | Icon, avatar, status or other visual before the text. An element of your own, such as an `Avatar`, keeps its size. |
| `selectionMode` | `"none" \| "single" \| "multiple"` |  | Selection mark that matches the owning picker. |
| `shortcut` | `string` |  | Trailing shortcut hint, e.g. "G P" or `formatShortcut("mod+n")`. Display only — bind the key yourself. |
| `tone` | `"default" \| "danger"` |  | Colour by intent: `danger` for a destructive action. |
| `trailing` | `ReactNode` |  | Metadata or a control after the text. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

See [Command](https://kit.revido.co/components/command.md) for the complete composition.

## Examples

### Inline

Shows CommandItem in the Command pattern. Use it when composing that part of Command.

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

- Slots: `description`, `leading`, `trailing`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "shortcut": {
      "type": "string",
      "description": "Trailing shortcut hint, e.g. \"G P\" or `formatShortcut(\"mod+n\")`. Display only — bind the key yourself."
    },
    "closeOnSelect": {
      "type": "boolean",
      "description": "Inside `CommandDialog`: close the palette after `onSelect` runs (default\ntrue, like every ⌘K palette). Pass `false` for an item that drills into\nmore choices.",
      "default": true
    },
    "description": {
      "x-kit": "node",
      "description": "Supporting line below the text."
    },
    "leading": {
      "anyOf": [
        {
          "x-kit": "node"
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "icon"
            },
            "icon": {
              "type": "string",
              "enum": [
                "bell",
                "check",
                "chevron-down",
                "chevron-left",
                "chevron-right",
                "chevron-up",
                "circle-help",
                "clipboard",
                "file-text",
                "flag",
                "folder-kanban",
                "folder-open",
                "inbox",
                "info",
                "mail",
                "message-square",
                "minus",
                "octagon-alert",
                "pencil",
                "plus",
                "search",
                "settings",
                "sparkles",
                "trash-2",
                "user",
                "users",
                "x",
                "revido-assistant"
              ]
            },
            "tone": {
              "type": "string",
              "enum": [
                "danger",
                "default",
                "info",
                "primary",
                "secondary",
                "success",
                "tertiary",
                "warning"
              ]
            }
          },
          "required": [
            "kind",
            "icon"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "status"
            },
            "category": {
              "type": "string",
              "enum": [
                "backlog",
                "blocked",
                "cancelled",
                "done",
                "in-progress",
                "in-review",
                "todo"
              ]
            },
            "color": {
              "type": "string"
            },
            "progress": {
              "type": "number"
            }
          },
          "required": [
            "kind",
            "category"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "avatar"
            },
            "name": {
              "type": "string"
            },
            "src": {
              "type": "string"
            },
            "shape": {
              "type": "string",
              "enum": [
                "person",
                "company"
              ]
            }
          },
          "required": [
            "kind",
            "name"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "color"
            },
            "color": {
              "type": "string"
            }
          },
          "required": [
            "kind",
            "color"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "flag"
            },
            "country": {
              "type": "string"
            }
          },
          "required": [
            "kind",
            "country"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "priority"
            },
            "level": {
              "type": "string",
              "enum": [
                "none",
                "low",
                "medium",
                "high",
                "urgent"
              ]
            }
          },
          "required": [
            "kind",
            "level"
          ],
          "additionalProperties": false
        }
      ],
      "description": "Icon, avatar, status or other visual before the text. An element of your own, such as an `Avatar`, keeps its size."
    },
    "disabledReason": {
      "type": "string",
      "description": "Why the option cannot be chosen; shown below the text."
    },
    "tone": {
      "type": "string",
      "enum": [
        "default",
        "danger"
      ],
      "description": "Colour by intent: `danger` for a destructive action."
    },
    "selectionMode": {
      "type": "string",
      "enum": [
        "none",
        "single",
        "multiple"
      ],
      "description": "Selection mark that matches the owning picker."
    },
    "isSelected": {
      "type": "boolean",
      "description": "Shows the option as selected."
    },
    "trailing": {
      "x-kit": "node",
      "description": "Metadata or a control after the text."
    },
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
    "disabled": {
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

## Candidates

- `command-item/commands-while-loading` — Show the commands you have, with a loading row for results still on their way.
- `command-item/client-search-dialog` — Wrap it in a DialogTrigger when a visible button opens the search.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

# MenuItem

> One action or option in a `Menu`.

- Status: **stable**
- Category: Overlays
- Import: `import { MenuItem } from "@revido/kit";`
- Live docs: /design/components/menu-item

One action or option in a `Menu`. Plain-string children set `textValue` for
type-ahead; pass `textValue` yourself for rich content. Shows a check (multiple)
or trailing check (single) when the menu has a `selectionMode`.

## When to use

- Use MenuItem in Menu.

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
| `children` | `ReactNode` |  | Content rendered inside the menu item; provide it when composing its body or slots. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `description` | `ReactNode` |  | Secondary line under the label. |
| `disabledReason` | `string` |  | Explains why this item cannot be selected. |
| `leading` | `OptionLeading` |  | Semantic leading visual, also used in selected controls. |
| `shortcut` | `string` |  | Trailing shortcut hint, e.g. "⌘D". Display only — bind the key elsewhere. |
| `tone` | `"default" \| "danger"` | `"default"` | `danger` tints the item red (delete, remove, archive for good). |
| `download` | `boolean \| string` |  | Causes the browser to download the linked URL. A string may be provided to suggest a file name. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#download). |
| `href` | `string` |  | A URL to link to. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#href). |
| `hrefLang` | `string` |  | Hints at the human language of the linked URL. See[MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#hreflang). |
| `isDisabled` | `boolean` |  | Whether the item is disabled. |
| `onAction` | `(() => void)` |  | Handler that is called when the item is selected. |
| `onPress` | `((e: PressEvent) => void)` |  | Handler that is called when the press is released over the target. |
| `ping` | `string` |  | A space-separated list of URLs to ping when the link is followed. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#ping). |
| `referrerPolicy` | `HTMLAttributeReferrerPolicy` |  | How much of the referrer to send when following the link. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#referrerpolicy). |
| `rel` | `string` |  | The relationship between the linked resource and the current page. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel). |
| `render` | `((props: DetailedHTMLProps<LinkWithRequiredHref, HTMLAnchorElement> \| DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>, renderProps: MenuIte…` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Note: You can check if `'href' in props` in order to tell whether to render an `<a>` element. Requirements: - You must render the expected element type (e.g. if `<a>` is expected, you cannot render a `<button>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `routerOptions` | `undefined` |  | Options for the configured client side router. |
| `shouldCloseOnSelect` | `boolean` |  | Whether the menu should close when the menu item is selected. |
| `target` | `HTMLAttributeAnchorTarget` |  | The target window for the link. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#target). |
| `textValue` | `string` |  | A string representation of the item's contents, used for features like typeahead. |
| `value` | `T` |  | The object value that this item represents. When using dynamic collections, this is set automatically. |

See [Menu](/design/components/menu.md) for the complete composition.

## Examples

### Anatomy

Shows MenuItem in the Menu pattern. Use it when composing that part of Menu.

Usage fragment · Supply the application values shown below.

```tsx
<Card className="w-full max-w-sm">
  <CardHeader>
    <CardTitle>Open proposals</CardTitle>
    <CardDescription>Sent in the last 30 days</CardDescription>
    <CardAction>
      <MenuTrigger>
        <Button variant="ghost" size="icon-sm" aria-label="More">
          <MoreHorizontal />
        </Button>
        <Menu placement="bottom end" aria-label="Proposal actions">
          <MenuItem id="edit" leading={{ kind: "icon", icon: <Pencil /> }}>Edit</MenuItem>
          <MenuItem id="duplicate" leading={{ kind: "icon", icon: <Copy /> }}>Duplicate</MenuItem>
          <MenuSeparator />
          <MenuItem id="delete" leading={{ kind: "icon", icon: <Trash2 /> }} tone="danger">Delete</MenuItem>
        </Menu>
      </MenuTrigger>
    </CardAction>
  </CardHeader>
  <CardContent className="flex flex-col gap-3">
    <div className="flex items-baseline gap-2">
      <span className="text-2xl font-semibold tabular-nums">€ 62.000</span>
      <Badge variant="soft" tone="success">+12% vs last month</Badge>
    </div>
    <div className="flex items-center justify-between">
      <AvatarGroup max={3} size="sm">
        <Avatar name="Ana Silva" />
        <Avatar name="Bram de Vries" />
        <Avatar name="Chloé Martin" />
        <Avatar name="Daan Jansen" />
      </AvatarGroup>
      <span className="text-xs text-foreground-tertiary">4 awaiting a reply</span>
    </div>
  </CardContent>
  <CardFooter>
    <Button size="sm" variant="ghost">Dismiss</Button>
    <Button size="sm">Review</Button>
  </CardFooter>
</Card>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.68 0.19 27))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.6 0.15 27 / 10%) / dark oklch(0.65 0.15 27 / 18%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `z-popover`

## Related

- [Button](/design/components/button.md)
- [Command](/design/components/command.md)
- [Popover](/design/components/popover.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`, `description`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the menu item; provide it when composing its body or slots."
    },
    "leading": {
      "oneOf": [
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
      "description": "Semantic leading visual, also used in selected controls."
    },
    "disabledReason": {
      "type": "string",
      "description": "Explains why this item cannot be selected."
    },
    "shortcut": {
      "type": "string",
      "description": "Trailing shortcut hint, e.g. \"⌘D\". Display only — bind the key elsewhere."
    },
    "description": {
      "x-kit": "node",
      "description": "Secondary line under the label."
    },
    "tone": {
      "type": "string",
      "enum": [
        "default",
        "danger"
      ],
      "description": "`danger` tints the item red (delete, remove, archive for good).",
      "default": "default"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "href": {
      "type": "string"
    },
    "target": {
      "type": "string"
    },
    "rel": {
      "type": "string"
    },
    "id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        }
      ]
    },
    "value": {
      "x-kit-unsupported": "Unresolved generic T requires an app binding."
    },
    "isDisabled": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `menu-item/literal-anatomy-1` — Static component anatomy; bind events in the consuming app.
- `menu-item/literal-anatomy-2` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `value` — Unresolved generic T requires an app binding.

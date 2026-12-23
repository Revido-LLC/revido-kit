# SelectItem

> One shared option row in a Select, ComboBox or custom ListBox.

- Status: **stable**
- Category: Forms
- Import: `import { SelectItem } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/select-item

One shared option row in a Select, ComboBox or custom ListBox.

## When to use

- Use SelectItem in Select.

## When not to use

- Use Select for the full pattern.

## Keyboard

- Enter / Space / ↓ — open
- ↑ / ↓ — move
- Type — jump to option
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  | Content rendered inside the select item; provide it when composing its body or slots. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `description` | `ReactNode` |  | Supporting description below the select item title; provide it when the title needs context. |
| `disabledReason` | `string` |  | Explain why the select item cannot be used; provide it when disabling an available-looking action. |
| `leading` | `OptionLeading` |  | Content placed before the main label in select item; use it for an icon, avatar or other identifier. |
| `meta` | `string` |  | Compact neutral metadata, rendered only in the option list. |
| `shortcut` | `string` |  | Keyboard shortcut displayed by select item; set it when the same action also has a registered shortcut. |
| `tone` | `"default" \| "danger"` |  | Semantic colour treatment for the select item; choose it to convey status or action intent. |
| `download` | `boolean \| string` |  | Causes the browser to download the linked URL. A string may be provided to suggest a file name. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#download). |
| `href` | `string` |  | A URL to link to. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#href). |
| `hrefLang` | `string` |  | Hints at the human language of the linked URL. See[MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#hreflang). |
| `isDisabled` | `boolean` |  | Whether the item is disabled. |
| `onAction` | `(() => void)` |  | Handler that is called when a user performs an action on the item. The exact user event depends on the collection's `selectionBehavior` prop and the interaction modality. |
| `onPress` | `((e: PressEvent) => void)` |  | Handler that is called when the press is released over the target. |
| `ping` | `string` |  | A space-separated list of URLs to ping when the link is followed. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#ping). |
| `referrerPolicy` | `HTMLAttributeReferrerPolicy` |  | How much of the referrer to send when following the link. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#referrerpolicy). |
| `rel` | `string` |  | The relationship between the linked resource and the current page. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel). |
| `render` | `((props: DetailedHTMLProps<LinkWithRequiredHref, HTMLAnchorElement> \| DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>, renderProps: ListBox…` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Note: You can check if `'href' in props` in order to tell whether to render an `<a>` element. Requirements: - You must render the expected element type (e.g. if `<a>` is expected, you cannot render a `<button>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `routerOptions` | `undefined` |  | Options for the configured client side router. |
| `target` | `HTMLAttributeAnchorTarget` |  | The target window for the link. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#target). |
| `textValue` | `string` |  | A string representation of the item's contents, used for features like typeahead. |
| `value` | `object` |  | The object value that this item represents. When using dynamic collections, this is set automatically. |

See [Select](https://kit.revido.co/components/select.md) for the complete composition.

## Examples

### Hand-written sections

Shows SelectItem in the Select pattern. Use it when composing that part of Select.

Usage fragment · Supply the application values shown below.

```tsx
<Select label="Assignee">
  <SelectSection title="Design"><SelectItem id="rodrigo" leading={personOption({ id: "rodrigo", name: "Rodrigo" }).leading}>Rodrigo</SelectItem></SelectSection>
</Select>
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [Option](https://kit.revido.co/components/option.md)
- [ComboBox](https://kit.revido.co/components/combo-box.md)
- [RadioGroup](https://kit.revido.co/components/radio-group.md)
- [Menu](https://kit.revido.co/components/menu.md)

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
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the select item; provide it when composing its body or slots."
    },
    "description": {
      "x-kit": "node",
      "description": "Supporting description below the select item title; provide it when the title needs context."
    },
    "meta": {
      "type": "string",
      "description": "Compact neutral metadata, rendered only in the option list."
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
      "description": "Content placed before the main label in select item; use it for an icon, avatar or other identifier."
    },
    "shortcut": {
      "type": "string",
      "description": "Keyboard shortcut displayed by select item; set it when the same action also has a registered shortcut."
    },
    "disabledReason": {
      "type": "string",
      "description": "Explain why the select item cannot be used; provide it when disabling an available-looking action."
    },
    "tone": {
      "type": "string",
      "enum": [
        "default",
        "danger"
      ],
      "description": "Semantic colour treatment for the select item; choose it to convey status or action intent."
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
      "x-kit-unsupported": "object is not a supported JSON type."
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

- `select-item/invoice-status-by-stage` — Group the options with SelectSection when a short list falls into clear stages.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `value` — object is not a supported JSON type.

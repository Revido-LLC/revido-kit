# ListRow

> One row in a `ListView`: at least 36px tall (taller with a subtitle), title + optional subtitle, trailing
property slots.

- Status: **stable**
- Category: Data display
- Import: `import { ListRow } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/list-row

One row in a `ListView`: at least 36px tall (taller with a subtitle), title + optional subtitle, trailing
property slots. Interactive controls inside `trailing` / `leading` should
stop propagation so they don't activate the row. In a `ListView` with `onReorder` the row also shows a
drag handle and move up / move down buttons (give the row an `id`). The whole row is the drag source,
on mouse and on touch (long press); controls inside the row never start a drag.

## When to use

- Use ListRow in ListView.

## When not to use

- Use ListView for the full pattern.

## Keyboard

- ↑ / ↓ — move between rows
- Enter / Space — activate the focused row
- Shift+↑ / ↓ — extend selection (multi)
- Reorderable lists: press and drag anywhere on a row (grab cursor on hover; touch: long press, so scrolling still works); links, buttons and inputs inside the row never start a drag
- Reorderable lists: Tab from a row to its drag handle and move up / move down buttons — Enter moves the row; Tab again leaves the row
- Reorderable lists: Enter on the drag handle starts a keyboard drag; ↑ / ↓ choose a place; Enter drops; Escape cancels

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `ReactNode` |  | Primary label (title). |
| `children` | `ReactNode` |  | The row's content. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `leading` | `LeadingVisual` |  | Visual before the text: `{ kind: "avatar", name }` and the like in the Kit's size, or an element such as `<Avatar size="md" />`, as in `Chip`. Decorative: the title names the row. |
| `subtitle` | `ReactNode` |  | Secondary meta under the title (id, client, due…). |
| `trailing` | `ReactNode` |  | Trailing property pickers / badges (status, assignee, priority). |
| `allowsArrowNavigation` | `boolean` |  | Whether the row should support arrow key navigation even when the containing collection uses tab keyboard navigation. Allows users to navigate between rows with arrow keys while focus is on an interactive child element within the row. |
| `download` | `boolean \| string` |  | Causes the browser to download the linked URL. A string may be provided to suggest a file name. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#download). |
| `focusMode` | `"child" \| "row"` |  | Whether the row or its first focusable child element should be focused when navigating to the row. Defaults to 'row'. |
| `href` | `string` |  | A URL to link to. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#href). |
| `hrefLang` | `string` |  | Hints at the human language of the linked URL. See[MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#hreflang). |
| `isDisabled` | `boolean` |  | Whether the item is disabled. |
| `onAction` | `(() => void)` |  | Handler that is called when a user performs an action on the item. The exact user event depends on the collection's `selectionBehavior` prop and the interaction modality. |
| `onPress` | `((e: PressEvent) => void)` |  | Handler that is called when the press is released over the target. |
| `ping` | `string` |  | A space-separated list of URLs to ping when the link is followed. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#ping). |
| `referrerPolicy` | `HTMLAttributeReferrerPolicy` |  | How much of the referrer to send when following the link. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#referrerpolicy). |
| `rel` | `string` |  | The relationship between the linked resource and the current page. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel). |
| `render` | `DOMRenderFunction<"div", GridListItemRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `routerOptions` | `undefined` |  | Options for the configured client side router. |
| `target` | `HTMLAttributeAnchorTarget` |  | The target window for the link. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#target). |
| `textValue` | `string` |  | A string representation of the item's contents, used for features like typeahead. |
| `value` | `object` |  | The object value that this item represents. When using dynamic collections, this is set automatically. |

See [ListView](https://kit.revido.co/components/list-view.md) for the complete composition.

## Examples

### Divided in a card

Shows ListRow in the ListView pattern. Use it when composing that part of ListView.

Usage fragment · Supply the application values shown below.

```tsx
<Card>
  <CardHeader>
    <CardTitle size="large"><h2>Recent shipments</h2></CardTitle>
    <CardAction><Button variant="outline" size="sm" href="/shipments">All shipments</Button></CardAction>
  </CardHeader>
  <ListView aria-label="Recent shipments" divided>
    <ListRow id="1" title="Femke Jansen" subtitle="Utrecht · DPD" href="/shipments/1" />
  </ListView>
</Card>
```

## Tokens

- `h-row`
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--background-selected` — Selected rows and items. Accent-tinted, translucent. (oklch(0.548 0.205 269.41 / 12%) / dark oklch(0.548 0.205 269.41 / 22%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--size-step-1` — Kit inner-part size scale step 1 (4px). Parent layouts own component dimensions. (0.25rem)

## Related

- [ListRow](https://kit.revido.co/components/list-row.md)
- [DataTable](https://kit.revido.co/components/data-table.md)
- [StatusLabel](https://kit.revido.co/components/status-label.md)
- [Badge](https://kit.revido.co/components/badge.md)
- [Peek](https://kit.revido.co/components/peek.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `subtitle`, `trailing`, `leading`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "title": {
      "x-kit": "node",
      "description": "Primary label (title)."
    },
    "subtitle": {
      "x-kit": "node",
      "description": "Secondary meta under the title (id, client, due…)."
    },
    "trailing": {
      "x-kit": "node",
      "description": "Trailing property pickers / badges (status, assignee, priority)."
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
      "description": "Visual before the text: `{ kind: \"avatar\", name }` and the like in the Kit's size, or an element such as `<Avatar size=\"md\" />`, as in `Chip`. Decorative: the title names the row."
    },
    "children": {
      "x-kit": "node",
      "description": "The row's content."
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
  "required": [
    "title"
  ]
}
```

## Candidates

- `list-row/icon-beside-first-line` — A two-line row keeps its leading icon beside the title.
- `list-row/unpaid-invoices` — Write the rows by hand when a list is short and fixed; pass items when it can change.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `value` — object is not a supported JSON type.

# TabList

> The track holding the `Tab`s.

- Status: **stable**
- Category: Navigation
- Import: `import { TabList } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/tab-list

The track holding the `Tab`s. Needs an `aria-label`. The selected pill (or
secondary underline) slides between tabs via `segment-indicator`.
Up to ~7 primary sections; the rest go in More. Use direct Tab children (or
an items render function) so trailing sections can move into the menu.

## When to use

- Use TabList in Tabs.

## When not to use

- Use Tabs for the full pattern.

## Keyboard

- ArrowLeft / ArrowRight — move and select
- Home / End — first / last tab
- Enter / Space / ArrowDown on More — open the menu
- Escape in More — close and return focus
- Tab — into the panel

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `overflow` | `TabOverflow` |  | Extra sections inside More. Trailing primary tabs also collapse automatically. |
| `children` | `ReactNode \| ((item: T) => ReactNode)` |  | The contents of the collection. |
| `dependencies` | `readonly any[]` |  | Values that should invalidate the item cache when using dynamic collections. |
| `items` | `Iterable<T>` |  | Item objects in the collection. |
| `render` | `DOMRenderFunction<"div", TabListRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |

See [Tabs](https://kit.revido.co/components/tabs.md) for the complete composition.

## Examples

### Secondary navigation

Shows TabList in the Tabs pattern. Use it when composing that part of Tabs.

Usage fragment · Supply the application values shown below.

```tsx
<Tabs defaultSelectedKey="month-close">
  <TabList aria-label="Finance sections">
    <Tab id="summary">Summary</Tab>
    <Tab id="month-close">Month close</Tab>
  </TabList>
  <TabPanel id="summary">Finance summary.</TabPanel>
  <TabPanel id="month-close">
    <Tabs variant="secondary" defaultSelectedKey="september">
      <TabList aria-label="Month close period">
        <Tab id="september">September</Tab>
        <Tab id="october">October</Tab>
      </TabList>
      <TabPanel id="september">September close.</TabPanel>
      <TabPanel id="october">October close.</TabPanel>
    </Tabs>
  </TabPanel>
</Tabs>
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--shadow-card` — Card elevation, scaled by the theme's shadow.card. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark 0 0 #0000)
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--radius-button` — Buttons, icon buttons, segmented tabs and button toolbars. A full pill unless the theme sets radius.button. (9999px)

## Related

- [SegmentedControl](https://kit.revido.co/components/segmented-control.md)
- [Toolbar](https://kit.revido.co/components/toolbar.md)
- [Button](https://kit.revido.co/components/button.md)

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
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "overflow": {
      "type": "object",
      "properties": {
        "label": {
          "type": "string",
          "description": "Visible label while a primary section is selected. Defaults to More."
        },
        "aria-label": {
          "type": "string",
          "description": "Trigger/menu accessible name. Defaults to More sections."
        },
        "items": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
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
              "label": {
                "x-kit": "node"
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
                ]
              },
              "href": {
                "type": "string"
              },
              "target": {
                "type": "string"
              },
              "textValue": {
                "type": "string"
              },
              "isDisabled": {
                "type": "boolean"
              },
              "badge": {
                "type": "boolean",
                "description": "Primary notification dot on the menu row and More segment."
              }
            },
            "required": [
              "id",
              "label"
            ],
            "additionalProperties": false
          },
          "description": "These items always stay in the menu, even when the track has room."
        }
      },
      "required": [
        "items"
      ],
      "additionalProperties": false,
      "description": "Extra sections inside More. Trailing primary tabs also collapse automatically."
    },
    "children": {
      "anyOf": [
        {
          "x-kit": "node"
        },
        {
          "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
        }
      ]
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `tab-list/secondary-navigation` — A quiet month switch beneath primary section tabs. Never use secondary as the only tab row.
- `tab-list/with-panels` — Shows with panels with Tabs. Use it for up to ~7 primary sections; the rest go in More.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `overflow.onAction` — Event handlers are not settable props; use component events/actions with an app binding.
- `children` — Function/render prop requires application code; it is not a literal or binding.

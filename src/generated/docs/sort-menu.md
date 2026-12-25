# SortMenu

> Order a list by a field and direction; the button shows the applied sort and offers Reset to default.

- Status: **beta**
- Category: Navigation
- Import: `import { SortMenu } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/sort-menu

Order a list: pick a field and a direction. The button stays a quiet
**Sort** while the default order applies; once changed it turns cobalt and
reads "Updated ↓", and the menu offers **Reset to default**.

Controlled — keep `value` in the URL next to filters. Put it in the view
`Toolbar` after the filter trigger. Not for column-header sorting in a data
table (the table owns that).

## When to use

- Ordering lists and boards from a view toolbar, next to FilterButton.

## When not to use

- List pages with a Display control — ordering lives in DisplayOptions (one control for layout, grouping and ordering).
- Column-header sorting in a data table — the table owns it.

## Keyboard

- Enter / Space — open
- Arrow keys + Enter — choose field or direction
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `defaultValue` (required) | `SortValue` |  | The view's default order: the button shows the sort only when it differs, and "Reset" returns here. |
| `onChange` (required) | `(next: SortValue) => void` |  | Called with the new field and direction. |
| `options` (required) | `readonly SortOption[]` |  | The fields people can sort by. |
| `value` (required) | `SortValue` |  | The current field and direction. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `label` | `string` | `"Sort"` | Text of the trigger. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "icon-xs" \| "icon-sm" \| "icon" \| "icon-lg"` | `"sm"` | Button height, same values as `Button` `size`. Default `sm`; use `md` beside md fields in a toolbar. The icon follows it. |

## Examples

### Default vs applied

A quiet “Sort” on the default order; “Priority ↓” in cobalt once changed.

Usage fragment · Supply the application values shown below.

```tsx
<SortMenu options={options} value={sort} defaultValue={DEFAULT_SORT} onChange={setSort} />
```

### In the view toolbar

Change the order and watch the list and the button follow.

Usage fragment · Supply the application values shown below.

```tsx
<Toolbar aria-label="View controls">
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
  <SortMenu options={sorts} value={sort} defaultValue={DEFAULT_SORT} onChange={setSort} />
</Toolbar>
```

### Sort clients

List only the fields people sort by, and pass the starting order as defaultValue so they can return to it.

Usage fragment · Supply the application values shown below.

```tsx
<SortMenu
  options={[
    { id: "name", label: "Name" },
    { id: "revenue", label: "Revenue" },
  ]}
  value={{ field: "name", direction: "asc" }}
  defaultValue={{ field: "name", direction: "asc" }}
  onChange={setSort}
/>
```

## Tokens

- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))

## Related

- [FilterBar](https://kit.revido.co/components/filter-bar.md)
- [DisplayOptions](https://kit.revido.co/components/display-options.md)
- [Toolbar](https://kit.revido.co/components/toolbar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "options": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Stable identifier, used for selection, links and accessibility."
          },
          "label": {
            "type": "string",
            "description": "Visible text of the option, and its accessible name."
          },
          "description": {
            "type": "string",
            "description": "Supporting line, for a label that needs context."
          },
          "meta": {
            "type": "string",
            "description": "Compact list-only metadata, such as a person's project or organization role."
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
            "description": "Icon, avatar, status or other visual before the label."
          },
          "shortcut": {
            "type": "string",
            "description": "Shows a keyboard shortcut; the app registers the shortcut itself."
          },
          "isDisabled": {
            "type": "boolean",
            "description": "The option cannot be chosen now."
          },
          "disabledReason": {
            "type": "string",
            "description": "With `isDisabled`, why the option cannot be chosen."
          },
          "tone": {
            "type": "string",
            "enum": [
              "default",
              "danger"
            ],
            "description": "Colour by intent: `danger` for a destructive action."
          },
          "keywords": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "description": "Extra search terms, such as synonyms."
          },
          "directionLabels": {
            "x-kit-unsupported": "Tuple requires positional schemas (only fixed ReactNode tuples are composable).",
            "description": "Direction words for this field, e.g. [\"Oldest first\", \"Newest first\"]. Default ascending / descending."
          }
        },
        "required": [
          "id",
          "label"
        ],
        "additionalProperties": false
      },
      "description": "The fields people can sort by."
    },
    "value": {
      "type": "object",
      "properties": {
        "field": {
          "type": "string"
        },
        "direction": {
          "type": "string",
          "enum": [
            "asc",
            "desc"
          ]
        }
      },
      "required": [
        "field",
        "direction"
      ],
      "additionalProperties": false,
      "description": "The current field and direction."
    },
    "defaultValue": {
      "type": "object",
      "properties": {
        "field": {
          "type": "string"
        },
        "direction": {
          "type": "string",
          "enum": [
            "asc",
            "desc"
          ]
        }
      },
      "required": [
        "field",
        "direction"
      ],
      "additionalProperties": false,
      "description": "The view's default order: the button shows the sort only when it differs, and \"Reset\" returns here."
    },
    "label": {
      "type": "string",
      "description": "Text of the trigger.",
      "default": "Sort"
    },
    "size": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "xs",
            "sm",
            "md",
            "lg",
            "icon-xs",
            "icon-sm",
            "icon",
            "icon-lg"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "Button height, same values as `Button` `size`. Default `sm`; use `md` beside md fields in a toolbar. The icon follows it.",
      "default": "sm"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "options",
    "value",
    "defaultValue"
  ]
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
      "type": "object",
      "properties": {
        "field": {
          "type": "string"
        },
        "direction": {
          "type": "string",
          "enum": [
            "asc",
            "desc"
          ]
        }
      },
      "required": [
        "field",
        "direction"
      ],
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `sort-menu/sort-clients` — List only the fields people sort by, and pass the starting order as defaultValue so they can return to it.

## Unsupported props

- `options[].directionLabels` — Tuple requires positional schemas (only fixed ReactNode tuples are composable).
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

# SortMenu

> Order a list by a field and direction; the button shows the applied sort and offers Reset to default.

- Status: **beta**
- Category: Navigation
- Import: `import { SortMenu } from "@revido-llc/kit";`
- Live docs: /design/components/sort-menu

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
| `onChange` (required) | `(next: SortValue) => void` |  |  |
| `options` (required) | `readonly SortOption[]` |  |  |
| `value` (required) | `SortValue` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |
| `label` | `string` |  |  |

## Examples

### Default vs applied

A quiet “Sort” on the default order; “Priority ↓” in cobalt once changed.

```tsx
<SortMenu options={options} value={sort} defaultValue={DEFAULT_SORT} onChange={setSort} />
```

### In the view toolbar

Change the order and watch the list and the button follow.

```tsx
<Toolbar aria-label="View controls">
  <FilterButton … />
  <SortMenu … />
</Toolbar>
```

### Literal anatomy

Static component anatomy; bind events in the consuming app.

```tsx
<SortMenu options={[{ id: "name", label: "Name" }]} value={{ field: "name", direction: "asc" }} defaultValue={{ field: "name", direction: "asc" }} />
```

## Tokens

- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))

## Related

- [FilterBar](/design/components/filter-bar.md)
- [DisplayOptions](/design/components/display-options.md)
- [Toolbar](/design/components/toolbar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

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
            "type": "string"
          },
          "label": {
            "type": "string"
          },
          "description": {
            "type": "string"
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
                      "x"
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
          "shortcut": {
            "type": "string"
          },
          "isDisabled": {
            "type": "boolean"
          },
          "disabledReason": {
            "type": "string"
          },
          "tone": {
            "type": "string",
            "enum": [
              "default",
              "danger"
            ]
          },
          "keywords": {
            "type": "array",
            "items": {
              "type": "string"
            }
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
      }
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
      "additionalProperties": false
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
      "type": "string"
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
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

- `sort-menu/literal-anatomy` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `options[].directionLabels` — Tuple requires positional schemas (only fixed ReactNode tuples are composable).
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

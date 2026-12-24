# FilterBar

> Linear-style filtering: Filter → field → values; active filters become editable chips with is / is not and Clear filters.

- Status: **stable**
- Category: Navigation
- Import: `import { FilterBar, FilterButton, FilterChips, isFilterActive } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/filter-bar

Linear-style filtering for lists and boards: **Filter** opens a searchable
list of fields → pick values (with counts; several = "is any of"); typing
also matches values across fields. Each active field becomes a chip —
field · operator (is / is not) · values · remove — and **Clear filters**
resets them.

Controlled and app-agnostic: you own `value` (store it in the URL) and
apply it to your data. `FilterBar` lays the trigger and chips out inline;
in a view toolbar use `FilterButton` there and `FilterChips` on the row
below. Not for a single on/off toggle (Switch / segmented Tabs) or free-text
search (SearchField).

## When to use

- Narrowing a list or board by properties (status, assignee, priority…).
- In a view toolbar: FilterButton in the bar, FilterChips on the row below.

## When not to use

- Free-text search — use SearchField.
- A single on/off condition — use a Switch or segmented Tabs.
- Ordering or layout — use SortMenu and DisplayOptions.

## Keyboard

- Enter / Space on Filter — open the field list (type to search fields and values)
- Arrow keys + Enter — choose a field, then toggle values
- Backspace in an empty search — back to fields
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `fields` (required) | `readonly FilterField[]` |  | Fields rendered by the filter bar; provide them when configuring its content. |
| `onChange` (required) | `(next: FilterValue) => void` |  | Receive changes from the filter bar; use it to update controlled application state. |
| `value` (required) | `FilterValue` |  | Active filters (controlled). Keep it in the URL so views are shareable. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `isDisabled` | `boolean` | `false` | Disable every trigger, chip and open picker while a query/mutation is pending. |
| `label` | `string` |  | Trigger label. Default "Filter". |

## Examples

### View toolbar (filter · sort · display · reset)

The full pattern on live data. Applied filters show as chips under the bar; a changed sort or display turns its button cobalt; Reset view appears once anything differs from the defaults.

Usage fragment · Supply the application values shown below.

```tsx
<Toolbar aria-label="View controls">
  <FilterButton fields={fields} value={filters} onChange={setFilters} />
  <SortMenu options={sorts} value={sort} defaultValue={DEFAULT_SORT} onChange={setSort} />
  <ToolbarSeparator />
  <DisplayOptions layouts={layouts} orderings={orderings} value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />
</Toolbar>
{modified ? <Button variant="ghost" size="xs" onPress={resetView}><RotateCcw /> Reset view</Button> : null}
<FilterChips fields={fields} value={filters} onChange={setFilters} />
```

### Nothing applied

Plain outlined buttons and no chip row: the default view.

Usage fragment · Supply the application values shown below.

```tsx
<FilterButton fields={fields} value={{}} onChange={setFilters} />
```

### Inline bar

Trigger + chips on one wrapping row. The second bar is disabled while a request is pending; open pickers and free-value controls receive the same disabled state.

Usage fragment · Supply the application values shown below.

```tsx
<FilterBar fields={fields} value={filters} onChange={setFilters} isDisabled={query.isPending} />
// Custom field: renderValueControl: ({ value, onValueChange, isDisabled }) => <DatePicker ... isDisabled={isDisabled} />
```

### Filter tasks by status

Use FilterBar when the button and its applied filters belong on one line.

Usage fragment · Supply the application values shown below.

```tsx
<FilterBar
  fields={[
    { id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "done", label: "Done" }] },
  ]}
  value={{ status: { values: ["open"] } }}
  onChange={setFilters}
/>
```

### Filter button for a toolbar

Place FilterButton in a crowded toolbar and show the applied filters somewhere else.

Usage fragment · Supply the application values shown below.

```tsx
<FilterButton
  fields={[
    { id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "done", label: "Done" }] },
  ]}
  value={{}}
  onChange={setFilters}
/>
```

### Applied filters as chips

Render FilterChips under a toolbar so people can change or remove each applied filter.

Usage fragment · Supply the application values shown below.

```tsx
<FilterChips
  fields={[
    { id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "done", label: "Done" }] },
  ]}
  value={{ status: { values: ["open"] } }}
  onChange={setFilters}
/>
```

## Tokens

- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [SortMenu](https://kit.revido.co/components/sort-menu.md)
- [DisplayOptions](https://kit.revido.co/components/display-options.md)
- [Toolbar](https://kit.revido.co/components/toolbar.md)
- [Command](https://kit.revido.co/components/command.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "fields": {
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
          "icon": {
            "x-kit": "node"
          },
          "group": {
            "type": "string",
            "description": "Section in the field list (\"Properties\", \"People\"…). Default \"Filters\"."
          },
          "options": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "value": {
                  "type": "string"
                },
                "count": {
                  "type": "number",
                  "description": "How many records match — shown right-aligned."
                },
                "keywords": {
                  "type": "array",
                  "items": {
                    "type": "string"
                  },
                  "description": "Extra search terms."
                },
                "label": {
                  "type": "string",
                  "description": "Accessible name for the option; provide it when the control needs a clear label."
                },
                "description": {
                  "type": "string",
                  "description": "Supporting description below the option title; provide it when the title needs context."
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
                  "description": "Content placed before the main label in option; use it for an icon, avatar or other identifier."
                },
                "shortcut": {
                  "type": "string",
                  "description": "Keyboard shortcut displayed by option; set it when the same action also has a registered shortcut."
                },
                "isDisabled": {
                  "type": "boolean",
                  "description": "Disable interaction with the option; use it when the action is unavailable."
                },
                "disabledReason": {
                  "type": "string",
                  "description": "Explain why the option cannot be used; provide it when disabling an available-looking action."
                },
                "tone": {
                  "type": "string",
                  "enum": [
                    "default",
                    "danger"
                  ],
                  "description": "Semantic colour treatment for the option; choose it to convey status or action intent."
                }
              },
              "required": [
                "value",
                "label"
              ],
              "additionalProperties": false
            }
          },
          "multiple": {
            "type": "boolean",
            "description": "Pick several values (OR within the field). Default true."
          },
          "negatable": {
            "type": "boolean",
            "description": "Offer \"is not\" in the chip's operator menu. Default true."
          },
          "emptyMessage": {
            "type": "string",
            "description": "Shown when no option matches the search."
          },
          "searchValue": {
            "type": "string",
            "description": "The remote search query, when the app owns it (kept across reopening)."
          },
          "loading": {
            "type": "boolean",
            "description": "Results for a remote search are loading."
          },
          "searchError": {
            "type": "string",
            "description": "A remote search failed — shown above the results."
          },
          "pagination": {
            "type": "object",
            "properties": {
              "hasNext": {
                "type": "boolean"
              },
              "hasPrevious": {
                "type": "boolean"
              }
            },
            "required": [
              "hasNext",
              "hasPrevious"
            ],
            "additionalProperties": false,
            "description": "Remote results come in pages."
          },
          "renderValueControl": {
            "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
            "description": "A free value instead of an option list (a number, a date): renders this\ncontrol in the picker and the chip. One value per field."
          },
          "formatValue": {
            "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
            "description": "Label for a value that isn't one of `options` (free values, remote ids)."
          },
          "defaultValues": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "description": "The view's baseline: these values don't count as an active filter (no chip, no count)."
          }
        },
        "required": [
          "id",
          "label",
          "options"
        ],
        "additionalProperties": false
      },
      "description": "Fields rendered by the filter bar; provide them when configuring its content."
    },
    "value": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "object",
        "properties": {
          "values": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "operator": {
            "type": "string",
            "enum": [
              "is",
              "is-not"
            ],
            "description": "Default \"is\"."
          }
        },
        "required": [
          "values"
        ],
        "additionalProperties": false
      },
      "description": "Active filters (controlled). Keep it in the URL so views are shareable."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disable every trigger, chip and open picker while a query/mutation is pending.",
      "default": false
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "label": {
      "type": "string",
      "description": "Trigger label. Default \"Filter\"."
    }
  },
  "additionalProperties": false,
  "required": [
    "fields",
    "value"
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
      "properties": {},
      "additionalProperties": {
        "type": "object",
        "properties": {
          "values": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "operator": {
            "type": "string",
            "enum": [
              "is",
              "is-not"
            ],
            "description": "Default \"is\"."
          }
        },
        "required": [
          "values"
        ],
        "additionalProperties": false
      }
    }
  }
]
```

## Candidates

- `filter-bar/filter-tasks-by-status` — Use FilterBar when the button and its applied filters belong on one line.

## Unsupported props

- `fields[].onSearchChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `fields[].pagination.onNext` — Event handlers are not settable props; use component events/actions with an app binding.
- `fields[].pagination.onPrevious` — Event handlers are not settable props; use component events/actions with an app binding.
- `fields[].renderValueControl` — Function/render prop requires application code; it is not a literal or binding.
- `fields[].formatValue` — Function/render prop requires application code; it is not a literal or binding.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

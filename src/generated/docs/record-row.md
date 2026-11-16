# RecordRow

> A two-line record opener with a visible type word and full accessible name.

- Status: **beta**
- Category: Data display
- Import: `import { RecordRow, RecordCard, RecordList, RecordPeek, RecordProvider } from "@revido-llc/kit";`
- Live docs: /design/components/record-row

Two-line record opener for Rev lists. Use a plain ListRow for selectable work lists.

## When to use

- Show mixed record summaries in a Rev reply or read-only record section.

## When not to use

- Use ListRow for selectable work lists and KanbanCard for board lanes.

## Keyboard

- Enter opens the record panel.
- Cmd/Ctrl+Enter follows a real page link.
- Arrow keys move through a RecordList.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `summary` (required) | `RecordSummary` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |
| `density` | `"compact" \| "default"` | `"compact"` |  |
| `onOpen` | `((summary: RecordSummary) => void)` |  |  |

## Examples

### Compact rows and card

```tsx
<RecordRow summary={summary} density="compact" onOpen={openRecord} />
```

### Preview body

```tsx
<div className="w-(--popover-width-md)"><RecordPreview summary={summary} /></div>
```

### Long meeting title and metric

```tsx
<RecordRow summary={longMeeting} />
```

### Loaded list

```tsx
<RecordList refs={refs} results={results} />
```

### Unavailable contact

```tsx
<RecordRow summary={contactWithoutHref} />
```

## Tokens

- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- ListRow (not in the Kit yet)
- [WorkItemRow](/design/components/work-item-row.md)
- KanbanCard (not in the Kit yet)
- [RecordDrawer](/design/components/record-drawer.md)
- [HoverCard](/design/components/hover-card.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "summary": {
      "type": "object",
      "properties": {
        "type": {
          "type": "string",
          "enum": [
            "person",
            "client",
            "deal",
            "proposal",
            "project",
            "feature",
            "module",
            "task",
            "bug",
            "meeting",
            "doc"
          ]
        },
        "id": {
          "type": "string"
        },
        "href": {
          "type": "string",
          "description": "Canonical page link. Omit when the reader has no page to open."
        },
        "title": {
          "type": "string"
        },
        "identifier": {
          "type": "string"
        },
        "typeLabel": {
          "type": "string",
          "const": "Contact",
          "description": "Contact is a person record presented as a client contact."
        },
        "leading": {
          "oneOf": [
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
                    "todo",
                    "in-progress",
                    "done",
                    "cancelled"
                  ]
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
                }
              },
              "required": [
                "kind",
                "icon"
              ],
              "additionalProperties": false
            }
          ]
        },
        "status": {
          "type": "object",
          "properties": {
            "label": {
              "type": "string"
            },
            "category": {
              "type": "string"
            }
          },
          "required": [
            "label",
            "category"
          ],
          "additionalProperties": false
        },
        "context": {
          "type": "string"
        },
        "contextLabel": {
          "type": "string",
          "description": "Label for context in record details; defaults to the relationship named by the record type."
        },
        "metric": {
          "$ref": "#/definitions/shared1"
        },
        "fields": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/shared1"
          }
        }
      },
      "required": [
        "type",
        "id",
        "title",
        "leading",
        "fields"
      ],
      "additionalProperties": false
    },
    "density": {
      "type": "string",
      "enum": [
        "compact",
        "default"
      ],
      "default": "compact"
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "summary"
  ],
  "definitions": {
    "shared1": {
      "type": "object",
      "properties": {
        "label": {
          "type": "string"
        },
        "value": {
          "type": "string"
        }
      },
      "required": [
        "label",
        "value"
      ],
      "additionalProperties": false
    }
  }
}
```

### Events

```json
[
  {
    "name": "onOpen",
    "payload": {
      "type": "object",
      "properties": {
        "type": {
          "type": "string",
          "enum": [
            "person",
            "client",
            "deal",
            "proposal",
            "project",
            "feature",
            "module",
            "task",
            "bug",
            "meeting",
            "doc"
          ]
        },
        "id": {
          "type": "string"
        },
        "href": {
          "type": "string",
          "description": "Canonical page link. Omit when the reader has no page to open."
        },
        "title": {
          "type": "string"
        },
        "identifier": {
          "type": "string"
        },
        "typeLabel": {
          "type": "string",
          "const": "Contact",
          "description": "Contact is a person record presented as a client contact."
        },
        "leading": {
          "oneOf": [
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
                    "todo",
                    "in-progress",
                    "done",
                    "cancelled"
                  ]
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
                  "const": "icon"
                },
                "icon": {
                  "type": "string",
                  "enum": [
                    "person",
                    "client",
                    "deal",
                    "proposal",
                    "project",
                    "feature",
                    "module",
                    "task",
                    "bug",
                    "meeting",
                    "doc"
                  ]
                }
              },
              "required": [
                "kind",
                "icon"
              ],
              "additionalProperties": false
            }
          ]
        },
        "status": {
          "type": "object",
          "properties": {
            "label": {
              "type": "string"
            },
            "category": {
              "type": "string"
            }
          },
          "required": [
            "label",
            "category"
          ],
          "additionalProperties": false
        },
        "context": {
          "type": "string"
        },
        "contextLabel": {
          "type": "string",
          "description": "Label for context in record details; defaults to the relationship named by the record type."
        },
        "metric": {
          "type": "object",
          "properties": {
            "label": {
              "type": "string"
            },
            "value": {
              "type": "string"
            }
          },
          "required": [
            "label",
            "value"
          ],
          "additionalProperties": false
        },
        "fields": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "label": {
                "type": "string"
              },
              "value": {
                "type": "string"
              }
            },
            "required": [
              "label",
              "value"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "type",
        "id",
        "title",
        "leading",
        "fields"
      ],
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `record-row/compact-rows-and-card` — Compact rows and card (documented: Prop summary is not a literal or binding.)

## Unsupported props

- `summary.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpen.payload.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.

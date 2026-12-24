# RecordList

> Reply surface: ordered mixed records, final-size loading rows, retry, and in-place expansion.

- Status: **beta**
- Category: Data display
- Import: `import { RecordList } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/record-list

Reply surface: ordered mixed records, final-size loading rows, retry, and in-place expansion.

## When to use

- Use RecordList in RecordRow.

## When not to use

- Use RecordRow for the full pattern.

## Keyboard

- Enter opens the record panel.
- Cmd/Ctrl+Enter follows a real page link.
- Arrow keys move through a RecordList.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `refs` (required) | `RecordRef[]` |  | Record references rendered by record list; provide them when the list should resolve a set of records. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `density` | `"compact" \| "default"` | `"compact"` | Row spacing for the record list; use compact in dense lists and default or comfortable where space allows. |
| `label` | `string` |  | Accessible name for the record list; provide it when the control needs a clear label. |
| `onOpen` | `((summary: RecordSummary) => void)` |  | Handle open from the record list; provide it when the application needs to respond to that interaction. |
| `results` | `RecordResult[]` |  | Preloaded results in the same order as refs. When omitted, RecordProvider loads them. |

See [RecordRow](https://kit.revido.co/components/record-row.md) for the complete composition.

## Examples

### Loaded list

Shows RecordList in the RecordRow pattern. Use it when composing that part of RecordRow.

Usage fragment · Supply the application values shown below.

```tsx
<RecordList refs={refs} results={results} />
```

## Tokens

- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [ListRow](https://kit.revido.co/components/list-row.md)
- [WorkItemRow](https://kit.revido.co/components/work-item-row.md)
- [KanbanCard](https://kit.revido.co/components/kanban-card.md)
- [RecordDrawer](https://kit.revido.co/components/record-drawer.md)
- [HoverCard](https://kit.revido.co/components/hover-card.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "refs": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "type": {
            "$ref": "#/definitions/shared1"
          },
          "id": {
            "type": "string"
          }
        },
        "required": [
          "type",
          "id"
        ],
        "additionalProperties": false
      },
      "description": "Record references rendered by record list; provide them when the list should resolve a set of records."
    },
    "results": {
      "type": "array",
      "items": {
        "oneOf": [
          {
            "type": "object",
            "properties": {
              "status": {
                "type": "string",
                "const": "ok"
              },
              "summary": {
                "type": "object",
                "properties": {
                  "type": {
                    "$ref": "#/definitions/shared1"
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
                              "x",
                              "revido-assistant"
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
                    "$ref": "#/definitions/shared2"
                  },
                  "fields": {
                    "type": "array",
                    "items": {
                      "$ref": "#/definitions/shared2"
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
            },
            "required": [
              "status",
              "summary"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "status": {
                "type": "string",
                "const": "unavailable"
              }
            },
            "required": [
              "status"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "status": {
                "type": "string",
                "const": "error"
              }
            },
            "required": [
              "status"
            ],
            "additionalProperties": false
          }
        ]
      },
      "description": "Preloaded results in the same order as refs. When omitted, RecordProvider loads them."
    },
    "density": {
      "type": "string",
      "enum": [
        "compact",
        "default"
      ],
      "description": "Row spacing for the record list; use compact in dense lists and default or comfortable where space allows.",
      "default": "compact"
    },
    "label": {
      "type": "string",
      "description": "Accessible name for the record list; provide it when the control needs a clear label."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "refs"
  ],
  "definitions": {
    "shared1": {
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
    "shared2": {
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

- `record-list/compact-rows-and-card` — Shows compact rows and card with RecordRow. Use it to show mixed record summaries in a Rev reply or read-only record section. (documented: Prop summary is not a literal or binding.)

## Unsupported props

- `results[].summary.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpen.payload.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.

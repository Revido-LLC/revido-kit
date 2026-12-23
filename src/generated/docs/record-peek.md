# RecordPeek

> Read-only record panel on RecordDrawer; host drawer handover uses returnToWorkspace.

- Status: **beta**
- Category: Data display
- Import: `import { RecordPeek } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/record-peek

Read-only record panel on RecordDrawer; host drawer handover uses returnToWorkspace.

## When to use

- Use RecordPeek in RecordRow.

## When not to use

- Use RecordRow for the full pattern.

## Keyboard

- Enter opens the record panel.
- Cmd/Ctrl+Enter follows a real page link.
- Arrow keys move through a RecordList.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `loadDetail` (required) | `(ref: RecordRef) => Promise<RecordDetailResult>` |  | Asynchronous loader for a record detail; provide it when record peek opens a record preview. |
| `onClose` (required) | `() => void` |  | Handle close from the record peek; provide it when the application needs to respond to that interaction. |
| `summary` (required) | `RecordSummary \| null` |  | Summary data rendered by record peek; provide it when the record has been loaded. |
| `onAskRev` | `((summary: RecordSummary) => void)` |  | Handle ask Rev from the record peek; provide it when the application needs to respond to that interaction. |
| `onOpenPage` | `((summary: RecordSummary) => void)` |  | Handle open Page from the record peek; provide it when the application needs to respond to that interaction. |
| `onOpenWorkspaceIssue` | `((summary: RecordSummary, back: () => void) => boolean)` |  | Handle open Workspace Issue from the record peek; provide it when the application needs to respond to that interaction. |
| `returnToWorkspace` | `{ title: string; onBack: () => void; }` |  | Workspace return action for record peek; provide it when a peek temporarily replaces an editable drawer. |

See [RecordRow](https://kit.revido.co/components/record-row.md) for the complete composition.

## Examples

### RecordPeek part

Shows RecordPeek in the RecordRow pattern. Use it when composing that part of RecordRow.

Usage fragment · Supply the application values shown below.

```tsx
<RecordPeek summary={recordSummary} loadDetail={loadDetail} onClose={closePeek} />
```

## Tokens

- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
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
    "summary": {
      "anyOf": [
        {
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
        {
          "type": "null"
        }
      ],
      "description": "Summary data rendered by record peek; provide it when the record has been loaded."
    },
    "loadDetail": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Asynchronous loader for a record detail; provide it when record peek opens a record preview."
    },
    "returnToWorkspace": {
      "type": "object",
      "properties": {
        "title": {
          "type": "string"
        }
      },
      "required": [
        "title"
      ],
      "additionalProperties": false,
      "description": "Workspace return action for record peek; provide it when a peek temporarily replaces an editable drawer."
    }
  },
  "additionalProperties": false,
  "required": [
    "summary",
    "loadDetail"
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
    "name": "onClose",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onOpenPage",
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
  },
  {
    "name": "onAskRev",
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
  },
  {
    "name": "onOpenWorkspaceIssue",
    "payload": {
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
        },
        "back": {
          "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
        }
      },
      "required": [
        "summary",
        "back"
      ],
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `record-peek/compact-rows-and-card` — Shows compact rows and card with RecordRow. Use it to show mixed record summaries in a Rev reply or read-only record section. (documented: Prop summary is not a literal or binding.)

## Unsupported props

- `summary.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onClose` — Event handlers are not settable props; use component events/actions with an app binding.
- `loadDetail` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenPage.payload.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpenPage` — Event handlers are not settable props; use component events/actions with an app binding.
- `onAskRev.payload.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onAskRev` — Event handlers are not settable props; use component events/actions with an app binding.
- `returnToWorkspace.onBack` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenWorkspaceIssue.summary.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.
- `onOpenWorkspaceIssue.back` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenWorkspaceIssue` — Event handlers are not settable props; use component events/actions with an app binding.

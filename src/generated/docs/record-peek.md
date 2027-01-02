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
| `loadDetail` (required) | `(ref: RecordRef) => Promise<RecordDetailResult>` |  | Loads the record's detail. |
| `onClose` (required) | `() => void` |  | Called when the panel closes. |
| `summary` (required) | `RecordSummary \| null` |  | The record to show; `null` closes the panel. |
| `actions` | `((summary: RecordSummary) => RecordAction[])` |  | Your own actions for the open record, by record; they follow "Ask Rev about this" and precede "Open page". |
| `onAskRev` | `((summary: RecordSummary) => void)` |  | Shows "Ask Rev about this" and is called when it is chosen. Older name for one entry in `actions`. |
| `onOpenPage` | `((summary: RecordSummary) => void)` |  | Called for "Open page"; without it the record's `href` opens. |
| `onOpenRelated` | `((summary: RecordSummary, back: () => void) => boolean)` | `onOpenWorkspaceIssue` | Called for a related record in the panel. Return `true` after opening it in the app's own drawer; call `back` to restore this panel. |
| `onOpenWorkspaceIssue` | `((summary: RecordSummary, back: () => void) => boolean)` |  | Older name for `onOpenRelated`. |
| `returnToWorkspace` | `{ title: string; onBack: () => void; }` |  | Goes back to the editable drawer this panel replaced. |

## Sample

Short and complete, with made-up data.

```tsx
"use client";

import { RecordPeek, type RecordSummary } from "@revido/kit";
import { useState } from "react";

export function Example() {
  const summary: RecordSummary = { type: "project", id: "p1", title: "Website redesign", leading: { kind: "status", category: "todo" }, fields: [] };
  const [open, setOpen] = useState<RecordSummary | null>(summary);

  return (
    <RecordPeek summary={open} loadDetail={async () => ({ status: "ok", detail: { sections: [] } })} onClose={() => setOpen(null)} />
  );
}
```

See [RecordRow](https://kit.revido.co/components/record-row.md) for the complete composition.

## Examples

### RecordPeek part

Shows RecordPeek in the RecordRow pattern. Use it when composing that part of RecordRow.

Usage fragment · Supply the application values shown below.

```tsx
const summary: RecordSummary = { type: "project", id: "p1", title: "Website redesign", leading: { kind: "status", category: "todo" }, fields: [] };
const [open, setOpen] = useState<RecordSummary | null>(summary);

<RecordPeek summary={open} loadDetail={async () => ({ status: "ok", detail: { sections: [] } })} onClose={() => setOpen(null)} />
```

## Tokens

- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 11%) / dark oklch(1 0 75 / 14%))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)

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
              "description": "`person`, `client`, `deal`, `proposal`, `project`, `feature`, `module`, `task`, `bug`, `meeting`, `doc`, or a type of your own."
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
      "description": "The record to show; `null` closes the panel."
    },
    "loadDetail": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Loads the record's detail."
    },
    "actions": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Your own actions for the open record, by record; they follow \"Ask Rev about this\" and precede \"Open page\"."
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
      "description": "Goes back to the editable drawer this panel replaced."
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
          "description": "`person`, `client`, `deal`, `proposal`, `project`, `feature`, `module`, `task`, `bug`, `meeting`, `doc`, or a type of your own."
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
                  "type": "string"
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
          "description": "`person`, `client`, `deal`, `proposal`, `project`, `feature`, `module`, `task`, `bug`, `meeting`, `doc`, or a type of your own."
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
                  "type": "string"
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
    "name": "onOpenRelated",
    "payload": {
      "type": "object",
      "properties": {
        "summary": {
          "type": "object",
          "properties": {
            "type": {
              "type": "string",
              "description": "`person`, `client`, `deal`, `proposal`, `project`, `feature`, `module`, `task`, `bug`, `meeting`, `doc`, or a type of your own."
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
                      "type": "string"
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
          "x-kit-unsupported": "Function or render prop; needs app code."
        }
      },
      "required": [
        "summary",
        "back"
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
              "description": "`person`, `client`, `deal`, `proposal`, `project`, `feature`, `module`, `task`, `bug`, `meeting`, `doc`, or a type of your own."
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
                      "type": "string"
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
          "x-kit-unsupported": "Function or render prop; needs app code."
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

- `record-peek/compact-rows-and-card` — Shows compact rows and card with RecordRow. Use it to show mixed record summaries in an assistant reply or read-only record section. (documented: Prop summary is not a literal or binding.)

## Unsupported props

- `summary.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onClose` — Event handler; use component events/actions with an app binding.
- `loadDetail` — Function or render prop; needs app code.
- `onOpenPage.payload.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpenPage` — Event handler; use component events/actions with an app binding.
- `actions` — Function or render prop; needs app code.
- `onAskRev.payload.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onAskRev` — Event handler; use component events/actions with an app binding.
- `returnToWorkspace.onBack` — Event handler; use component events/actions with an app binding.
- `onOpenRelated.summary.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpenRelated.back` — Function or render prop; needs app code.
- `onOpenRelated` — Event handler; use component events/actions with an app binding.
- `onOpenWorkspaceIssue.summary.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpenWorkspaceIssue.back` — Function or render prop; needs app code.
- `onOpenWorkspaceIssue` — Event handler; use component events/actions with an app binding.

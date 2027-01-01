# RecordProvider

> Supplies Kit record surfaces with app-owned loading and actions, and hosts one read-only peek.

- Status: **beta**
- Category: Data display
- Import: `import { RecordProvider } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/record-provider

Supplies Kit record surfaces with app-owned loading and actions, and hosts one read-only peek.

## When to use

- Use RecordProvider in RecordRow.

## When not to use

- Use RecordRow for the full pattern.

## Keyboard

- Enter opens the record panel.
- Cmd/Ctrl+Enter follows a real page link.
- Arrow keys move through a RecordList.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The part of the app that shows records. |
| `loadDetail` (required) | `(ref: RecordRef) => Promise<RecordDetailResult>` |  | Loads the detail of a record when its preview opens. |
| `loadSummaries` (required) | `(refs: RecordRef[]) => Promise<RecordResult[]>` |  | Loads the summaries of the records on screen, in one batch. |
| `actions` | `((summary: RecordSummary) => RecordAction[])` |  | Your own actions for the open record, by record; they follow "Ask Rev about this" and precede "Open page". |
| `canAskRev` | `boolean` | `true` | Whether the current reader can use Rev. Older name for leaving the entry out of `actions`. |
| `onAskRev` | `((summary: RecordSummary) => void)` |  | Shows "Ask Rev about this" and is called when it is chosen. Older name for one entry in `actions`. |
| `onOpenPage` | `((summary: RecordSummary) => void)` |  | Called for "Open page"; without it the record's `href` opens. |
| `onOpenRelated` | `((summary: RecordSummary, back: () => void) => boolean)` |  | Called for a related record in the panel. Return `true` after opening it in the app's own drawer; call `back` to restore this panel. |
| `onOpenWorkspaceIssue` | `((summary: RecordSummary, back: () => void) => boolean)` |  | Older name for `onOpenRelated`. |
| `recordTypes` | `Readonly<Record<string, RecordTypeDefinition>>` |  | Your own record types by name, such as `invoice`: a label, and optionally a context label and an icon. Every record surface inside reads them. An entry for a type the Kit knows replaces its name and icon. |
| `returnToWorkspace` | `{ title: string; onBack: () => void; }` |  | Used when a workspace's editable drawer hands its place to a read-only record. |

## Sample

Short and complete, with made-up data.

```tsx
import { RecordProvider, type RecordSummary, RecordList } from "@revido/kit";

export function Example() {
  const summary: RecordSummary = { type: "project", id: "p1", title: "Website redesign", leading: { kind: "status", category: "todo" }, fields: [] };

  return (
    <RecordProvider
      loadSummaries={async (refs) => refs.map(() => ({ status: "ok", summary }))}
      loadDetail={async () => ({ status: "ok", detail: { sections: [] } })}
    >
      <RecordList refs={[{ type: "project", id: "p1" }]} />
    </RecordProvider>
  );
}
```

See [RecordRow](https://kit.revido.co/components/record-row.md) for the complete composition.

## Examples

### Your own record types

Shows RecordProvider in the RecordRow pattern. Use it when composing that part of RecordRow.

Usage fragment · Supply the application values shown below.

```tsx
const recordTypes = {
  invoice: { label: "Invoice", contextLabel: "Customer", icon: <Receipt /> },
  patient: { label: "Patient", contextLabel: "Practice", icon: <Stethoscope /> },
};

<RecordProvider
  recordTypes={recordTypes}
  actions={(record) => record.type === "invoice"
    ? [{ id: "remind", label: "Send reminder", icon: <Send />, onAction: () => sendReminder(record.id) }]
    : []}
  loadSummaries={loadSummaries}
  loadDetail={loadDetail}
>
  <RecordList refs={[{ type: "invoice", id: "i1" }, { type: "patient", id: "n1" }]} />
</RecordProvider>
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

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node",
      "description": "The part of the app that shows records."
    },
    "loadSummaries": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Loads the summaries of the records on screen, in one batch."
    },
    "loadDetail": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Loads the detail of a record when its preview opens."
    },
    "recordTypes": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string",
            "description": "Readable name in the singular, such as \"Invoice\", already in the reader's language."
          },
          "contextLabel": {
            "type": "string",
            "description": "What `context` means for this type, such as \"Customer\". Previews leave the context of a new type out without it."
          },
          "icon": {
            "x-kit": "node",
            "description": "Icon of the type. Without it a new type gets the document icon and a known one keeps its own."
          }
        },
        "required": [
          "label"
        ],
        "additionalProperties": false
      },
      "description": "Your own record types by name, such as `invoice`: a label, and optionally a context label and an icon. Every record surface inside reads them. An entry for a type the Kit knows replaces its name and icon."
    },
    "actions": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Your own actions for the open record, by record; they follow \"Ask Rev about this\" and precede \"Open page\"."
    },
    "canAskRev": {
      "type": "boolean",
      "description": "Whether the current reader can use Rev. Older name for leaving the entry out of `actions`.",
      "default": true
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
      "description": "Used when a workspace's editable drawer hands its place to a read-only record."
    }
  },
  "additionalProperties": false,
  "required": [
    "children",
    "loadSummaries",
    "loadDetail"
  ]
}
```

### Events

```json
[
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

- `record-provider/compact-rows-and-card` — Shows compact rows and card with RecordRow. Use it to show mixed record summaries in an assistant reply or read-only record section. (documented: Prop summary is not a literal or binding.)

## Unsupported props

- `loadSummaries` — Function or render prop; needs app code.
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

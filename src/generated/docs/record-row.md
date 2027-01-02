# RecordRow

> A two-line record opener with a visible type word and full accessible name.

- Status: **beta**
- Category: Data display
- Import: `import { RecordRow, RecordCard, RecordList, RecordPeek, RecordProvider } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/record-row

Two-line record opener for lists of mixed records. Use a plain ListRow for selectable work lists.

## When to use

- Show mixed record summaries in an assistant reply or read-only record section.
- Show records of your own types, such as invoices or patients: name them in `recordTypes` of RecordProvider.

## When not to use

- Use ListRow for selectable work lists and KanbanCard for board lanes.

## Keyboard

- Enter opens the record panel.
- Cmd/Ctrl+Enter follows a real page link.
- Arrow keys move through a RecordList.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `summary` (required) | `RecordSummary` |  | The loaded record. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `density` | `"compact" \| "default"` | `"compact"` | Row spacing for the record row; use compact in dense lists and default or comfortable where space allows. |
| `onOpen` | `((summary: RecordSummary) => void)` |  | Called with the record when the row is pressed. |

## Sample

Short and complete, with made-up data.

```tsx
import { RecordRow } from "@revido/kit";

export function Example() {
  return (
    <RecordRow summary={{ type: "project", id: "p1", title: "Website redesign", identifier: "WEB-1", leading: { kind: "status", category: "in-progress" }, status: { label: "In progress", category: "in-progress" }, fields: [] }} />
  );
}
```

## Examples

### Compact rows and card

Shows compact rows and card with RecordRow. Use it to show mixed record summaries in an assistant reply or read-only record section.

Usage fragment · Supply the application values shown below.

```tsx
<RecordRow summary={summary} density="compact" onOpen={openRecord} />
```

### Preview body

Shows preview body with RecordRow. Use it to show mixed record summaries in an assistant reply or read-only record section.

Usage fragment · Supply the application values shown below.

```tsx
<div className="w-(--popover-width-md) max-w-full"><RecordPreview summary={summary} /></div>
```

### Default density rows

Default density keeps the same full-width flex row with roomier padding; titles truncate cleanly while identifiers, status and the right-aligned metric keep their width.

Usage fragment · Supply the application values shown below.

```tsx
<RecordRow summary={summary} density="default" onOpen={openRecord} />
```

### Long meeting title and metric

Shows long meeting title and metric with RecordRow. Use it to show mixed record summaries in an assistant reply or read-only record section.

Usage fragment · Supply the application values shown below.

```tsx
<RecordRow summary={longMeeting} />
```

### Loaded list

Shows loaded list with RecordRow. Use it to show mixed record summaries in an assistant reply or read-only record section.

Usage fragment · Supply the application values shown below.

```tsx
<RecordList refs={refs} results={results} />
```

### Unavailable contact

Shows unavailable contact with RecordRow. Use it to show mixed record summaries in an assistant reply or read-only record section.

Usage fragment · Supply the application values shown below.

```tsx
<RecordRow summary={contactWithoutHref} />
```

### Your own record types

Any app can use record surfaces: `recordTypes` gives invoices and patients their name, context label and icon in rows, cards, chips, previews and the panel, and `actions` adds what a reader can do with the open record.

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

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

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
      "additionalProperties": false,
      "description": "The loaded record."
    },
    "density": {
      "type": "string",
      "enum": [
        "compact",
        "default"
      ],
      "description": "Row spacing for the record row; use compact in dense lists and default or comfortable where space allows.",
      "default": "compact"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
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
  }
]
```

## Candidates

- `record-row/sample` — A short, complete RecordRow.

## Unsupported props

- `summary.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpen.payload.fields[].key` — DOM escape hatch or mounted reference; not settable.
- `onOpen` — Event handler; use component events/actions with an app binding.
- `ref` — DOM escape hatch or mounted reference; not settable.

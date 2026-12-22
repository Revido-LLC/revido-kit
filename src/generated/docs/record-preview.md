# RecordPreview

> A read-only record summary body; its parent chooses the width.

- Status: **beta**
- Category: Data display
- Import: `import { RecordPreview } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/record-preview

Read-only record preview body; its parent chooses the width.

## When to use

- Give an inline record chip a short, non-interactive preview.

## When not to use

- Use RecordPeek for full record detail and actions.

## Keyboard

- The containing HoverCard opens on focus and closes on Escape.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `displayId` | `string` | `summary?.identifier` | Human-readable record ID shown by record preview; provide it when the record has an external reference. |
| `error` | `string` |  | Failure message shown by record preview; provide it when loading the preview fails. |
| `href` | `string` | `summary?.href` | Navigation destination used by record preview; set it when the item should open a route or resource. |
| `id` | `string` |  | Stable identifier for record preview; provide it when selection, linking or accessibility needs a persistent key. |
| `loading` | `boolean` | `false` | Show the record preview loading state; set it while data is being fetched. |
| `properties` | `{ label: string; value: ReactNode; }[]` |  | Labelled record fields shown by record preview; provide them when the preview includes quick facts. |
| `status` | `{ label: string; tone?: "neutral" \| "success" \| "warning" \| "danger" \| "info"; }` |  | Current status shown by record preview; provide it when users need to see the item lifecycle. |
| `summary` | `RecordSummary` |  | Existing record views may pass their complete summary. |
| `title` | `string` | `summary?.title` | Visible title of the record preview; provide it when the item needs a named heading. |
| `type` | `RecordType` | `summary?.type` | Record or file type used by record preview; provide it so the correct preview and label can be chosen. |

## Examples

### Loaded

Shows RecordPreview after its data has loaded. Use it to give an inline record chip a short, non-interactive preview.

Usage fragment · Supply the application values shown below.

```tsx
<div className="w-(--popover-width-md)"><RecordPreview type="feature" displayId="HBR-WEB-1" title="Navigation" status={{ label: "In review", tone: "info" }} properties={properties} /></div>
```

### Loading and error

Shows loading and error with RecordPreview. Use it to give an inline record chip a short, non-interactive preview.

Usage fragment · Supply the application values shown below.

```tsx
<div className="w-(--popover-width-md)"><RecordPreview loading /></div>
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--muted` — Role: quiet inset fill tier, visible on raised cards. Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))

## Related

- [RecordChip](https://kit.revido.co/components/record-chip.md)
- [HoverCard](https://kit.revido.co/components/hover-card.md)
- [PropertyGrid](https://kit.revido.co/components/property-grid.md)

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
      "additionalProperties": false,
      "description": "Existing record views may pass their complete summary."
    },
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
      ],
      "description": "Record or file type used by record preview; provide it so the correct preview and label can be chosen."
    },
    "displayId": {
      "type": "string",
      "description": "Human-readable record ID shown by record preview; provide it when the record has an external reference."
    },
    "title": {
      "type": "string",
      "description": "Visible title of the record preview; provide it when the item needs a named heading."
    },
    "status": {
      "type": "object",
      "properties": {
        "label": {
          "type": "string"
        },
        "tone": {
          "type": "string",
          "enum": [
            "neutral",
            "success",
            "warning",
            "danger",
            "info"
          ]
        }
      },
      "required": [
        "label"
      ],
      "additionalProperties": false,
      "description": "Current status shown by record preview; provide it when users need to see the item lifecycle."
    },
    "properties": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string"
          },
          "value": {
            "x-kit": "node"
          }
        },
        "required": [
          "label",
          "value"
        ],
        "additionalProperties": false
      },
      "description": "Labelled record fields shown by record preview; provide them when the preview includes quick facts."
    },
    "href": {
      "type": "string",
      "description": "Navigation destination used by record preview; set it when the item should open a route or resource."
    },
    "loading": {
      "type": "boolean",
      "description": "Show the record preview loading state; set it while data is being fetched.",
      "default": false
    },
    "error": {
      "type": "string",
      "description": "Failure message shown by record preview; provide it when loading the preview fails."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string",
      "description": "Stable identifier for record preview; provide it when selection, linking or accessibility needs a persistent key."
    }
  },
  "additionalProperties": false,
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

## Candidates

- `record-preview/loaded` — Shows RecordPreview after its data has loaded. Use it to give an inline record chip a short, non-interactive preview. (documented: Element div is outside the Kit catalog.)

## Unsupported props

- `summary.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.

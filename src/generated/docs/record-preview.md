# RecordPreview

> A read-only record summary body; its parent chooses the width.

- Status: **beta**
- Category: Data display
- Import: `import { RecordPreview } from "@revido-llc/kit";`
- Live docs: /design/components/record-preview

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
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |
| `displayId` | `string` | `summary?.identifier` |  |
| `error` | `string` |  |  |
| `href` | `string` | `summary?.href` |  |
| `id` | `string` |  |  |
| `loading` | `boolean` | `false` |  |
| `properties` | `{ label: string; value: ReactNode; }[]` |  |  |
| `status` | `{ label: string; tone?: "neutral" \| "success" \| "warning" \| "danger" \| "info"; }` |  |  |
| `summary` | `RecordSummary` |  | Existing record views may pass their complete summary. |
| `title` | `string` | `summary?.title` |  |
| `type` | `RecordType` | `summary?.type` |  |

## Examples

### Loaded

```tsx
<div className="w-(--popover-width-md)"><RecordPreview type="feature" displayId="HBR-WEB-1" title="Navigation" status={{ label: "In review", tone: "info" }} properties={properties} /></div>
```

### Loading and error

```tsx
<div className="w-(--popover-width-md)"><RecordPreview loading /></div>
```

## Tokens

- `--foreground` — Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--muted` — Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))

## Related

- [RecordChip](/design/components/record-chip.md)
- [HoverCard](/design/components/hover-card.md)
- [PropertyGrid](/design/components/property-grid.md)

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
      "additionalProperties": false,
      "description": "Existing record views may pass their complete summary."
    },
    "type": {
      "$ref": "#/definitions/shared1"
    },
    "displayId": {
      "type": "string"
    },
    "title": {
      "type": "string"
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
      "additionalProperties": false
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
      }
    },
    "href": {
      "type": "string"
    },
    "loading": {
      "type": "boolean",
      "default": false
    },
    "error": {
      "type": "string"
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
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

## Candidates

- `record-preview/loaded` — Loaded (documented: Element div is outside the Kit catalog.)

## Unsupported props

- `summary.fields[].key` — DOM escape hatches and mounted references are not settable manifest props.

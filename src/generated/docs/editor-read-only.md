# EditorReadOnly

> Read-only canonical JSON, with Markdown fallback for records awaiting backfill.

- Status: **beta**
- Category: Forms
- Import: `import { EditorReadOnly } from "@revido/kit/editor";`
- Live docs: https://kit.revido.co/components/editor-read-only

Read-only canonical JSON, with Markdown fallback for records awaiting backfill. No editor engine or DOM is needed.

## When to use

- Use EditorReadOnly in Editor.

## When not to use

- Use Editor for the full pattern.

## Keyboard

- ⌘B / ⌘I / ⌘U / ⌘⇧S — formatting
- ⌘K — inline link field
- ⌘E — code
- ⌥F10 — focus the format bar
- / after whitespace or at a block start — insert a block; unmatched commands close the menu
- @ — search configured sources; # / [[ — dedicated triggers when configured
- @ type words and Ctrl+Shift+← / → — filter reference results when configured
- Arrow keys / Tab / Enter / Escape — navigate reference groups, choose or dismiss suggestions
- Composer Enter — send by default; submitShortcut chooses Enter, Cmd/Ctrl+Enter or none; Shift+Enter — new line
- Fixed toolbar arrows — move between controls; Tab — leave toolbar
- Resize handle ↑ / ↓ — 16px; Home / End — minimum / maximum

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `commentAnchors` | `{ anchors: { id: string; from: number; to: number; }[]; onCommentSelection?: ((anchor: { from: number; to: number; text: string; }) => void); onAnchorClick?:…` |  | Comment ranges shown in editor read only; provide them when readers can inspect anchored feedback. |
| `markdown` | `string` | `""` | Markdown document rendered by editor read only; provide it when rich JSON content is unavailable. |
| `resolveMediaSrc` | `MediaSrcResolver` |  | Resolver for private media URLs in editor read only; provide it when stored paths need signed display URLs. |
| `sources` | `ReferenceSource<unknown>[]` |  | Reference sources available to editor read only; provide them when mentions or linked records can be inserted. |
| `value` | `RichDoc` |  | Controlled value displayed by the editor read only; provide it when the application owns the current value. |

## Examples

### Read-only with identity links and anchors

Shows read-only with identity links and anchors with Editor. Use it for record descriptions, documents, and comment composers.

Runnable example

```tsx
"use client";

import { EditorReadOnly, type ReferenceSource } from "@revido/kit/editor";

const sources: ReferenceSource[] = [
  {
    id: "user",
    label: "People",
    search: async () => [{ id: "ana", label: "Ana Torres" }],
    renderPreview: ({ label }) => <div className="flex flex-col gap-1">
      <strong className="text-body">{label}</strong>
      <span className="text-body text-foreground-secondary">Design lead</span>
    </div>,
  },
  {
    id: "doc",
    label: "Docs",
    search: async () => [{ id: "spec", label: "Delivery spec" }],
    renderPreview: ({ label }) => <div className="flex flex-col gap-1">
      <strong className="text-body">{label}</strong>
      <span className="text-body text-foreground-secondary">Website launch</span>
    </div>,
  },
];

export default function DeliveryDecision() {
  return <EditorReadOnly
    markdown={"## Decision\n\n@[Ana Torres](user:ana) approved [[id:spec|Delivery spec]]."}
    sources={sources} commentAnchors={{ anchors: [{ id: "comment-1", from: 12, to: 13 }] }}
  />;
}
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--muted` — Role: quiet inset fill tier, visible on raised cards. Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--warning-subtle` — Soft warning tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.13 70 / 10%) / dark oklch(0.65 0.1408 70 / 18%))
- `--radius-card` — Cards and panels. (0.5rem)
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))

## Related

- [Popover](https://kit.revido.co/components/popover.md)
- [Toolbar](https://kit.revido.co/components/toolbar.md)
- [TextField](https://kit.revido.co/components/text-field.md)
- [Menu](https://kit.revido.co/components/menu.md)
- [Avatar](https://kit.revido.co/components/avatar.md)
- [Badge](https://kit.revido.co/components/badge.md)
- [Switch](https://kit.revido.co/components/switch.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit/editor`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "value": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "required": [
        "type",
        "content"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "doc"
        },
        "attrs": {
          "type": "object",
          "properties": {},
          "additionalProperties": true
        },
        "content": {
          "$ref": "#/definitions/shared1"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      },
      "x-kit-codec": "richDoc"
    },
    "markdown": {
      "type": "string",
      "description": "Markdown document rendered by editor read only; provide it when rich JSON content is unavailable.",
      "default": ""
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "commentAnchors": {
      "type": "object",
      "properties": {
        "anchors": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "from": {
                "type": "number"
              },
              "to": {
                "type": "number"
              }
            },
            "required": [
              "id",
              "from",
              "to"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "anchors"
      ],
      "additionalProperties": false,
      "description": "Comment ranges shown in editor read only; provide them when readers can inspect anchored feedback."
    },
    "sources": {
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
          "trigger": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "boolean",
                "const": false
              }
            ],
            "description": "`false`: never offered in a menu; the source only resolves chips already saved with its id (for example a renamed type)."
          },
          "icon": {
            "x-kit": "node"
          },
          "search": {
            "$ref": "#/definitions/shared3"
          },
          "canOpen": {
            "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
            "description": "Override the menu's opening rule for this source."
          },
          "renderItem": {
            "$ref": "#/definitions/shared3"
          },
          "renderChip": {
            "$ref": "#/definitions/shared3"
          },
          "renderPreview": {
            "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
            "description": "Optional context shown in a popover when a reader activates this reference. Return null to use the usual link or label."
          },
          "href": {
            "$ref": "#/definitions/shared3"
          },
          "toMarkdown": {
            "$ref": "#/definitions/shared3"
          }
        },
        "required": [
          "id",
          "label",
          "search"
        ],
        "additionalProperties": false
      },
      "description": "Reference sources available to editor read only; provide them when mentions or linked records can be inserted."
    },
    "resolveMediaSrc": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Resolver for private media URLs in editor read only; provide it when stored paths need signed display URLs."
    }
  },
  "additionalProperties": false,
  "definitions": {
    "shared2": {
      "anyOf": [
        {
          "$ref": "#/definitions/scope1paragraph"
        },
        {
          "$ref": "#/definitions/scope1heading"
        },
        {
          "$ref": "#/definitions/scope1blockquote"
        },
        {
          "$ref": "#/definitions/scope1bulletList"
        },
        {
          "$ref": "#/definitions/scope1orderedList"
        },
        {
          "$ref": "#/definitions/scope1taskList"
        },
        {
          "$ref": "#/definitions/scope1codeBlock"
        },
        {
          "$ref": "#/definitions/scope1horizontalRule"
        },
        {
          "$ref": "#/definitions/scope1table"
        },
        {
          "$ref": "#/definitions/scope1video"
        }
      ]
    },
    "shared1": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared2"
      }
    },
    "shared3": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
    },
    "shared4": {
      "type": "object",
      "properties": {
        "blockId": {
          "type": "string"
        }
      },
      "additionalProperties": true
    },
    "shared6": {
      "anyOf": [
        {
          "$ref": "#/definitions/scope1text"
        },
        {
          "$ref": "#/definitions/scope1hardBreak"
        },
        {
          "$ref": "#/definitions/scope1reference"
        },
        {
          "$ref": "#/definitions/scope1image"
        }
      ]
    },
    "shared5": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared6"
      }
    },
    "scope1paragraph": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "paragraph"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "$ref": "#/definitions/shared5"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1text": {
      "type": "object",
      "required": [
        "type",
        "text"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "text"
        },
        "text": {
          "type": "string",
          "minLength": 1
        },
        "attrs": {
          "type": "object",
          "properties": {},
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1heading": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "heading"
        },
        "attrs": {
          "type": "object",
          "properties": {
            "blockId": {
              "type": "string"
            },
            "level": {
              "type": "integer",
              "enum": [
                1,
                2,
                3,
                4,
                5,
                6
              ]
            }
          },
          "additionalProperties": true
        },
        "content": {
          "$ref": "#/definitions/shared5"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "shared7": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "type": "string"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "$ref": "#/definitions/shared1"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1blockquote": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "blockquote"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1bulletList": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "bulletList"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1listItem"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1orderedList": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "orderedList"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1listItem"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1listItem": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "listItem"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1taskList": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "taskList"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1taskItem"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1taskItem": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "taskItem"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1codeBlock": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "codeBlock"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1text"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1hardBreak": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "hardBreak"
        },
        "attrs": {
          "type": "object",
          "properties": {},
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1horizontalRule": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "horizontalRule"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1image": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "image"
        },
        "attrs": {
          "type": "object",
          "properties": {
            "src": {
              "type": "string"
            },
            "width": {
              "type": "number"
            },
            "height": {
              "type": "number"
            }
          },
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1reference": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "reference"
        },
        "attrs": {
          "type": "object",
          "properties": {
            "type": {
              "type": "string"
            },
            "id": {
              "type": "string"
            },
            "label": {
              "type": "string"
            }
          },
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1video": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "video"
        },
        "attrs": {
          "type": "object",
          "properties": {
            "blockId": {
              "type": "string"
            },
            "src": {
              "type": "string"
            },
            "width": {
              "type": "number"
            },
            "height": {
              "type": "number"
            }
          },
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1table": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "table"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1tableRow"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1tableRow": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "tableRow"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1tableHeader"
              },
              {
                "$ref": "#/definitions/scope1tableCell"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1tableHeader": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "tableHeader"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1tableCell": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "tableCell"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1mark": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "type": "string",
          "enum": [
            "bold",
            "italic",
            "underline",
            "strike",
            "code",
            "link",
            "highlight",
            "commentAnchor",
            "textStyle"
          ]
        },
        "attrs": {
          "type": "object",
          "additionalProperties": true
        }
      }
    }
  }
}
```

## Candidates

- `editor-read-only/portable-read-only-document` — Shows portable read-only document with Editor. Use it for record descriptions, documents, and comment composers.

## Unsupported props

- `commentAnchors.onCommentSelection` — Event handlers are not settable props; use component events/actions with an app binding.
- `commentAnchors.onAnchorClick` — Event handlers are not settable props; use component events/actions with an app binding.
- `sources[].search` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].canOpen` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderItem` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderChip` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderPreview` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].href` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].toMarkdown` — Function/render prop requires application code; it is not a literal or binding.
- `resolveMediaSrc` — Function/render prop requires application code; it is not a literal or binding.

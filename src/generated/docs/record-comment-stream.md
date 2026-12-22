# RecordCommentStream

> One chronological conversation after the record body: quiet interleaved events, expandable history, composer last.

- Status: **stable**
- Category: Overlays
- Import: `import { RecordCommentStream } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/record-comment-stream

One chronological conversation after the record body: quiet interleaved events, expandable history, composer last.

## When to use

- Use RecordCommentStream in RecordDrawer.

## When not to use

- Use RecordDrawer for the full pattern.

## Keyboard

- J / K or ↓ / ↑ — next / previous record, after saving edits.
- Enter or ⌘Enter — expand; Escape — collapse, then close.
- Tab — properties and actions; editing fields keep their own keys.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `composer` (required) | `ReactNode` |  | Composer node placed in record comment stream; provide it when users can add a comment. |
| `items` (required) | `StreamItem[]` |  | Chronological; callers omit internal comments for client viewers. |
| `filter` | `StreamFilter` |  | Current comment filter in record comment stream; set it when showing a subset of activity. |
| `onFilterChange` | `((filter: StreamFilter) => void)` |  | Handle filter Change from the record comment stream; provide it when the application needs to respond to that interaction. |
| `pinned` | `{ first?: boolean; latest?: number; }` |  | Pinned comment content in record comment stream; provide it when important context must stay above the stream. |
| `timeFormat` | `"relative" \| "time" \| "dateTime"` | `"relative"` | "relative" ("3 hours ago"), "time" (time of day) or "dateTime" (date and time of day) for event lines, as in Timeline. |
| `timeUnavailableLabel` | `string` | `"Time unavailable"` | Shown instead of the time when an item has no valid date. Pass a translation for non-English UIs. |
| `timeZone` | `string` | `the browser zone` | IANA zone for event times, as in Timeline. **Throws:** RangeError for an unknown zone: there is no silent fallback. |
| `virtualizeAfter` | `number` | `100` | Item-count threshold for virtualizing record comment stream; lower it when a long activity stream needs efficient rendering. |

See [RecordDrawer](https://kit.revido.co/components/record-drawer.md) for the complete composition.

## Examples

### Record inside another panel

Shows RecordCommentStream in the RecordDrawer pattern. Use it when composing that part of RecordDrawer.

Usage fragment · Supply the application values shown below.

```tsx
<RecordDrawer embedded isOpen recordType="feature" title="Client portal launch">
  <RecordPropertyBarEnd>5 of 8 tasks done</RecordPropertyBarEnd>
  <RecordSection title="Scope">Invoices, files and updates in one place.</RecordSection>
  <RecordDecisionBar tone="info" message="Harbor Studio approved the design." />
  <RecordCommentStream items={[]} composer="Comments open when the build starts." />
  <RecordFooter primary={{ label: "Start build" }} />
</RecordDrawer>
```

## Tokens

- `--record-drawer-width` — Record peek with a main column and property rail. (clamp(560px, 62vw, 880px))
- `--record-drawer-width-md` — Medium record peek with stacked properties. (clamp(420px, 48vw, 640px))
- `--record-drawer-width-sm` — Compact record peek; constrained to the viewport. (clamp(320px, 38vw, 480px))
- `--background-canvas` — App shell behind the inset panel: sidebar and outer frame. (oklch(0.964 0.0027 75) / dark oklch(0.145 0.0046 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- [Peek](https://kit.revido.co/components/peek.md)
- [EditableTitle](https://kit.revido.co/components/editable-title.md)
- [PropertySelect](https://kit.revido.co/components/property-select.md)
- [Disclosure](https://kit.revido.co/components/disclosure.md)
- [ProgressPill](https://kit.revido.co/components/progress-pill.md)

## Agent readiness

- Readiness: **agent-actionable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `composer`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "kind": {
            "type": "string",
            "enum": [
              "comment",
              "event"
            ]
          },
          "createdAt": {
            "type": "string"
          },
          "unread": {
            "type": "boolean"
          },
          "replies": {
            "x-kit-unsupported": "Recursive type requires a bounded app schema."
          },
          "render": {
            "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
          },
          "event": {
            "type": "object",
            "properties": {
              "actor": {
                "x-kit": "node"
              },
              "action": {
                "x-kit": "node"
              },
              "details": {
                "x-kit": "node"
              },
              "trailing": {
                "x-kit": "node",
                "description": "Right-aligned value on the first line (for example `<Amount signDisplay=\"exceptZero\" />`).\nRead by screen readers right after the sentence. Keep it short: it never wraps.\nRecordCommentStream event lines show it too, before the time."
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
                          "backlog",
                          "blocked",
                          "cancelled",
                          "done",
                          "in-progress",
                          "in-review",
                          "todo"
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
                  },
                  {
                    "type": "object",
                    "properties": {
                      "kind": {
                        "type": "string",
                        "const": "bot"
                      }
                    },
                    "required": [
                      "kind"
                    ],
                    "additionalProperties": false
                  }
                ]
              },
              "tone": {
                "type": "string",
                "enum": [
                  "default",
                  "warning",
                  "danger"
                ]
              }
            },
            "required": [
              "action"
            ],
            "additionalProperties": false,
            "description": "Structured activity event; render remains the fallback for legacy stream adapters."
          },
          "category": {
            "type": "string",
            "enum": [
              "status",
              "fields",
              "assignment",
              "other"
            ]
          },
          "actorId": {
            "type": "string",
            "description": "Stable actor identity for collapsing consecutive events; labels alone are a fallback."
          }
        },
        "required": [
          "id",
          "kind",
          "createdAt",
          "render"
        ],
        "additionalProperties": false
      },
      "description": "Chronological; callers omit internal comments for client viewers."
    },
    "composer": {
      "x-kit": "node",
      "description": "Composer node placed in record comment stream; provide it when users can add a comment."
    },
    "filter": {
      "type": "string",
      "enum": [
        "all",
        "comments",
        "status",
        "fields"
      ],
      "description": "Current comment filter in record comment stream; set it when showing a subset of activity."
    },
    "pinned": {
      "type": "object",
      "properties": {
        "first": {
          "type": "boolean"
        },
        "latest": {
          "type": "number"
        }
      },
      "additionalProperties": false,
      "description": "Pinned comment content in record comment stream; provide it when important context must stay above the stream."
    },
    "virtualizeAfter": {
      "type": "number",
      "description": "Item-count threshold for virtualizing record comment stream; lower it when a long activity stream needs efficient rendering.",
      "default": 100
    },
    "timeUnavailableLabel": {
      "type": "string",
      "description": "Shown instead of the time when an item has no valid date. Pass a translation for non-English UIs.",
      "default": "Time unavailable"
    },
    "timeZone": {
      "type": "string",
      "description": "IANA zone for event times, as in Timeline. Throws: RangeError for an unknown zone: there is no silent fallback."
    },
    "timeFormat": {
      "type": "string",
      "enum": [
        "relative",
        "time",
        "dateTime"
      ],
      "description": "\"relative\" (\"3 hours ago\"), \"time\" (time of day) or \"dateTime\" (date and time of day) for event lines, as in Timeline.",
      "default": "relative"
    }
  },
  "additionalProperties": false,
  "required": [
    "items",
    "composer"
  ]
}
```

### Events

```json
[
  {
    "name": "onFilterChange",
    "payload": {
      "type": "string",
      "enum": [
        "all",
        "comments",
        "status",
        "fields"
      ]
    }
  }
]
```

### Agent actions

```json
[
  {
    "name": "comments.add",
    "args": {
      "type": "object",
      "properties": {
        "body": {
          "type": "string"
        }
      },
      "required": [
        "body"
      ],
      "additionalProperties": false
    },
    "kind": "data",
    "risk": "medium",
    "reversible": false,
    "describe": "Add a plain-text comment to this record activity stream. The application authorizes its audience and persists the comment."
  }
]
```

Commands validate shape only. The app authorizes and persists them; destructive actions always require a person.

## Candidates

- `record-comment-stream/record-inside-another-panel` — Set embedded when the surface around it already owns focus and closing.

## Unsupported props

- `items[].replies` — Recursive type requires a bounded app schema.
- `items[].render` — Function/render prop requires application code; it is not a literal or binding.
- `items[].event.leading.icon` — Function/render prop requires application code; it is not a literal or binding.
- `onFilterChange` — Event handlers are not settable props; use component events/actions with an app binding.

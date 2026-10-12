# Timeline

> Compact activity events with day groups, small semantic markers, actor sentences and exact timestamps on focus or hover.

- Status: **stable**
- Category: Data display
- Import: `import { Timeline, TimelineItem } from "@revido-llc/kit";`
- Live docs: /design/components/timeline

A compact activity list grouped by day. Use for event history; editable conversations belong in RecordCommentStream.

## When to use

- Status changes, audit logs and activity dialogs.
- Use TimelineItem for events interleaved with comments.

## When not to use

- Editable conversations: use RecordCommentStream.
- Readiness gates: use Callout with Checklist.

## Keyboard

- Tab — focus timestamps and event actions.
- Enter / Space — show more events.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `readonly TimelineEvent[]` |  |  |
| `aria-label` | `string` |  |  |
| `className` | `string` |  |  |
| `density` | `"default" \| "compact"` | `"compact"` |  |
| `limit` | `number` | `5` |  |
| `now` | `Date` | `new Date()` |  |

## Examples

### Markers and tones

```tsx
<Timeline items={events} />
```

### Collapsed history

```tsx
<Timeline items={events} limit={1} />
```

### Literal history

Pass dated event objects directly; now defaults to the current time.

```tsx
<Timeline items={[{ id: "created", actor: "Ada", action: "created this item", createdAt: "2026-10-12T10:00:00Z", leading: { kind: "avatar", name: "Ada" } }]} />
```

### Literal event

Use as=div when embedding an event outside a list.

```tsx
<TimelineItem as="div" event={{ id: "created", actor: "Ada", action: "created this item", createdAt: "2026-10-12T10:00:00Z" }} />
```

## Tokens

- `--foreground` — Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--warning` — warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--destructive` — destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.68 0.19 27))

## Related

- [Callout](/design/components/callout.md)
- [RecordDrawer](/design/components/record-drawer.md)
- [StatusIcon](/design/components/status-icon.md)
- [Avatar](/design/components/avatar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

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
          "createdAt": {
            "type": "string"
          },
          "actor": {
            "x-kit": "node"
          },
          "action": {
            "x-kit": "node"
          },
          "details": {
            "x-kit": "node"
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
                      "done",
                      "backlog",
                      "todo",
                      "in-progress",
                      "in-review",
                      "cancelled",
                      "blocked"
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
              "warning",
              "danger",
              "default"
            ]
          }
        },
        "required": [
          "id",
          "createdAt",
          "action"
        ],
        "additionalProperties": false
      }
    },
    "now": {
      "x-kit-unsupported": "Date is a runtime object, not a JSON object."
    },
    "limit": {
      "type": "number",
      "default": 5
    },
    "density": {
      "type": "string",
      "enum": [
        "default",
        "compact"
      ],
      "default": "compact"
    },
    "className": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "items"
  ]
}
```

## Candidates

- `timeline/literal-history` — Pass dated event objects directly; now defaults to the current time.

## Unsupported props

- `items[].leading.icon` — Function/render prop requires application code; it is not a literal or binding.
- `now` — Date is a runtime object, not a JSON object.

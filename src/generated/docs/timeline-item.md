# TimelineItem

> Shared activity row for Timeline and interleaved RecordCommentStream events; use as="div" outside a list.

- Status: **stable**
- Category: Data display
- Import: `import { TimelineItem } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/timeline-item

Shared activity row for Timeline and interleaved RecordCommentStream events; use as="div" outside a list.

## When to use

- Use TimelineItem in Timeline.

## When not to use

- Use Timeline for the full pattern.

## Keyboard

- Tab — focus timestamps and event actions.
- Enter / Space — show more events.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `event` (required) | `TimelineEvent` |  | The event to show. |
| `as` | `"li" \| "div"` | `"li"` | HTML element: `div` outside a list. |
| `density` | `"default" \| "compact"` | `"compact"` | Row spacing for the timeline item; use compact in dense lists and default or comfortable where space allows. |
| `hourCycle` | `12 \| 24` | `what the locale uses` | 12 or 24 hours, for every time of day, also the one in the tooltip. |
| `now` | `Date` | `new Date()` | Reference time used by timeline item for relative labels; provide it for deterministic rendering or tests. |
| `timeFormat` | `"relative" \| "time" \| "dateTime"` | `"relative"` | "relative" ("3 hours ago"), "time" (time of day; the day heading carries the date) or "dateTime" (date and time of day, for logs read item by item; no tooltip, since the text is already complete). |
| `timeUnavailableLabel` | `string` | `"Time unavailable"` | Shown instead of the time when `createdAt` is not a valid date. Pass a translation for non-English UIs. |
| `timeZone` | `string` | `the browser zone` | IANA zone for the absolute and time-of-day text. **Throws:** RangeError for an unknown zone: there is no silent fallback. |

See [Timeline](https://kit.revido.co/components/timeline.md) for the complete composition.

## Examples

### Latest update only

Shows TimelineItem in the Timeline pattern. Use it when composing that part of Timeline.

Usage fragment · Supply the application values shown below.

```tsx
<TimelineItem
  as="div"
  event={{ id: "moved", actor: "Marco Silva", action: "moved this task to review", createdAt: "2026-10-12T10:00:00Z" }}
/>
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--warning` — Role: warning feedback tier. warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))

## Related

- [Callout](https://kit.revido.co/components/callout.md)
- [RecordDrawer](https://kit.revido.co/components/record-drawer.md)
- [StatusIcon](https://kit.revido.co/components/status-icon.md)
- [Avatar](https://kit.revido.co/components/avatar.md)
- [Amount](https://kit.revido.co/components/amount.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "event": {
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
        "id",
        "createdAt",
        "action"
      ],
      "additionalProperties": false,
      "description": "The event to show."
    },
    "as": {
      "type": "string",
      "enum": [
        "li",
        "div"
      ],
      "description": "HTML element: `div` outside a list.",
      "default": "li"
    },
    "now": {
      "x-kit-unsupported": "Date is a runtime object, not a JSON object.",
      "description": "Reference time used by timeline item for relative labels; provide it for deterministic rendering or tests."
    },
    "density": {
      "type": "string",
      "enum": [
        "default",
        "compact"
      ],
      "description": "Row spacing for the timeline item; use compact in dense lists and default or comfortable where space allows.",
      "default": "compact"
    },
    "timeZone": {
      "type": "string",
      "description": "IANA zone for the absolute and time-of-day text. Throws: RangeError for an unknown zone: there is no silent fallback."
    },
    "timeFormat": {
      "type": "string",
      "enum": [
        "relative",
        "time",
        "dateTime"
      ],
      "description": "\"relative\" (\"3 hours ago\"), \"time\" (time of day; the day heading carries the date) or \"dateTime\" (date and time of day, for logs read item by item; no tooltip, since the text is already complete).",
      "default": "relative"
    },
    "hourCycle": {
      "type": "number",
      "enum": [
        12,
        24
      ],
      "description": "12 or 24 hours, for every time of day, also the one in the tooltip."
    },
    "timeUnavailableLabel": {
      "type": "string",
      "description": "Shown instead of the time when `createdAt` is not a valid date. Pass a translation for non-English UIs.",
      "default": "Time unavailable"
    }
  },
  "additionalProperties": false,
  "required": [
    "event"
  ]
}
```

## Candidates

- `timeline-item/latest-update-only` — Set as to div when you show one event outside a list, such as the last change on a card.

## Unsupported props

- `event.leading.icon` — Function or render prop; needs app code.
- `now` — Date is a runtime object, not a JSON object.

# Timeline

> Compact activity events with day groups, small semantic markers, actor sentences, an optional end-aligned value per row and exact timestamps on focus or hover.

- Status: **stable**
- Category: Data display
- Import: `import { Timeline, TimelineItem } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/timeline

A compact activity list grouped by day. Use for event history; editable conversations belong in RecordCommentStream.

## When to use

- Status changes, audit logs and activity dialogs.
- A history where each row carries one signed value: pass trailing, plus timeZone and timeFormat="time" for after-the-fact review.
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
| `items` (required) | `readonly TimelineEvent[]` |  | The events, in the order they are shown. |
| `aria-label` | `string` |  | Accessible name of the list. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `density` | `"default" \| "compact"` | `"compact"` | Row spacing for the timeline; use compact in dense lists and default or comfortable where space allows. |
| `earlierLabel` | `string` | `"Earlier"` | Heading of the group for events whose `createdAt` is not a valid date. Pass a translation for non-English UIs. |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `4` | Outline level of the day headings: one below the heading of the section the timeline is in. It does not change the look. |
| `hourCycle` | `12 \| 24` | `what the locale uses` | 12 or 24 hours, for every time of day, also the one in the tooltip. |
| `limit` | `number` | `5` | Events shown before "Show more". |
| `now` | `Date` | `new Date()` | Reference time used by timeline for relative labels; provide it for deterministic rendering or tests. |
| `showLessLabel` | `string` | `"Show less"` | Text of the button that collapses the list back to `limit` events. Pass a translation for non-English UIs. |
| `showMoreLabel` | `((hidden: number) => string)` | `` (hidden) => `Show ${hidden} more` `` | Text of the button that reveals the events beyond `limit`, given how many are hidden. Pass a translation for non-English UIs. |
| `timeFormat` | `"relative" \| "time" \| "dateTime"` | `"relative"` | "relative" ("3 hours ago"), "time" (time of day; the day heading already carries the date, for histories reviewed after the fact) or "dateTime" (date and time of day on each item, for logs where an item is read on its own). |
| `timeUnavailableLabel` | `string` | `"Time unavailable"` | Shown instead of the time for an event whose `createdAt` is not a valid date. Passed to every item. |
| `timeZone` | `string` | `the browser zone` | IANA zone for day groups, "Today"/"Yesterday" (named in the Kit locale) and absolute times. **Throws:** RangeError for an unknown zone: there is no silent fallback. |

## Examples

### Markers and tones

Shows markers and tones with Timeline. Use it for status changes, audit logs and activity dialogs.

Usage fragment · Supply the application values shown below.

```tsx
<Timeline items={events} />
```

### Collapsed history

Shows collapsed history with Timeline. Use it for status changes, audit logs and activity dialogs.

Usage fragment · Supply the application values shown below.

```tsx
<Timeline items={events} limit={1} />
```

### Dated values per row

One end-aligned value per row; day groups and times in an explicit zone.

Usage fragment · Supply the application values shown below.

```tsx
<Timeline items={entries} limit={entries.length} timeZone="Europe/Amsterdam" timeFormat="time" />
```

### Invoice history

Pass plain event objects with a date; each row shows who did what and how long ago.

Usage fragment · Supply the application values shown below.

```tsx
<Timeline
  items={[
    { id: "paid", actor: "Harbor Studio", action: "paid the invoice", createdAt: "2026-10-14T09:30:00Z", leading: { kind: "status", category: "done" } },
    { id: "sent", actor: "Priya Nair", action: "sent the invoice", createdAt: "2026-10-12T10:00:00Z", leading: { kind: "avatar", name: "Priya Nair" } },
  ]}
/>
```

### Latest update only

Set as to div when you show one event outside a list, such as the last change on a card.

Usage fragment · Supply the application values shown below.

```tsx
<TimelineItem
  as="div"
  event={{ id: "moved", actor: "Marco Silva", action: "moved this task to review", createdAt: "2026-10-12T10:00:00Z" }}
/>
```

### Dutch labels (nl-NL)

Day titles and times follow the Kit locale (KitProvider locale). The strings the Kit cannot translate for you are props: pass each in your language.

Usage fragment · Supply the application values shown below.

```tsx
<Timeline items={events} limit={1}
  earlierLabel="Eerder"
  showMoreLabel={(hidden) => `Toon nog ${hidden}`}
  showLessLabel="Toon minder"
  timeUnavailableLabel="Tijd onbekend" />
```

### Date and time per row

Each item shows its full date and time, for logs where a row is read on its own rather than under its day heading.

Usage fragment · Supply the application values shown below.

```tsx
<Timeline items={entries} limit={entries.length} timeZone="Europe/Amsterdam" timeFormat="dateTime" />
```

### 24-hour clock

`hourCycle` sets 12 or 24 hours for every time, also in the tooltip, when the app does not follow the language.

Usage fragment · Supply the application values shown below.

```tsx
<Timeline items={entries} limit={entries.length} timeZone="Europe/Amsterdam" timeFormat="time" hourCycle={24} />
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
        "additionalProperties": false
      },
      "description": "The events, in the order they are shown."
    },
    "now": {
      "x-kit-unsupported": "Date is a runtime object, not a JSON object.",
      "description": "Reference time used by timeline for relative labels; provide it for deterministic rendering or tests."
    },
    "limit": {
      "type": "number",
      "description": "Events shown before \"Show more\".",
      "default": 5
    },
    "density": {
      "type": "string",
      "enum": [
        "default",
        "compact"
      ],
      "description": "Row spacing for the timeline; use compact in dense lists and default or comfortable where space allows.",
      "default": "compact"
    },
    "timeZone": {
      "type": "string",
      "description": "IANA zone for day groups, \"Today\"/\"Yesterday\" (named in the Kit locale) and absolute times. Throws: RangeError for an unknown zone: there is no silent fallback."
    },
    "timeFormat": {
      "type": "string",
      "enum": [
        "relative",
        "time",
        "dateTime"
      ],
      "description": "\"relative\" (\"3 hours ago\"), \"time\" (time of day; the day heading already carries the date, for histories reviewed after the fact) or \"dateTime\" (date and time of day on each item, for logs where an item is read on its own).",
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
    "earlierLabel": {
      "type": "string",
      "description": "Heading of the group for events whose `createdAt` is not a valid date. Pass a translation for non-English UIs.",
      "default": "Earlier"
    },
    "showMoreLabel": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Text of the button that reveals the events beyond `limit`, given how many are hidden. Pass a translation for non-English UIs."
    },
    "showLessLabel": {
      "type": "string",
      "description": "Text of the button that collapses the list back to `limit` events. Pass a translation for non-English UIs.",
      "default": "Show less"
    },
    "timeUnavailableLabel": {
      "type": "string",
      "description": "Shown instead of the time for an event whose `createdAt` is not a valid date. Passed to every item.",
      "default": "Time unavailable"
    },
    "headingLevel": {
      "type": "number",
      "enum": [
        1,
        2,
        3,
        4,
        5,
        6
      ],
      "description": "Outline level of the day headings: one below the heading of the section the timeline is in. It does not change the look.",
      "default": 4
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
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

- `timeline/invoice-history` — Pass plain event objects with a date; each row shows who did what and how long ago.

## Unsupported props

- `items[].leading.icon` — Function or render prop; needs app code.
- `now` — Date is a runtime object, not a JSON object.
- `showMoreLabel` — Function or render prop; needs app code.

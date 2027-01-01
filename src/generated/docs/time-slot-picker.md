# TimeSlotPicker

> Choose one free time of a day from a grid of times.

- Status: **beta**
- Category: Forms
- Import: `import { TimeSlotPicker } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/time-slot-picker

Choose one free time of a day: a grid of times that fills the width it gets, for bookings and appointments. Put it
beside or under a Calendar and give it the free times of the chosen day. Arrow keys move and choose, like any radio
group.

The app decides which times are free and how long they last; the picker writes them in `timeZone`. For any time of day
use TimeField; for a date with a time in a form use DatePicker.

## When to use

- Booking an appointment, a call or a delivery at one of the free times.
- Beside or under a Calendar, for the chosen day.

## When not to use

- Any time of day — use TimeField.
- A date with a time in a form — use DatePicker with `granularity`.
- Setting when somebody can be booked — use WeeklyHoursEditor.

## Keyboard

- Tab — go to the chosen time, or the first one
- Arrow keys — move and choose

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `slots` (required) | `readonly TimeSlot[]` |  | The free times of one day, in order. Leave out the ones that are taken, or set `isDisabled` to keep them in sight. |
| `aria-label` | `string` |  | Accessible name when there is no `label`. |
| `aria-labelledby` | `string` |  | Id of the element that names the picker, for example the heading with the day. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `defaultValue` | `string` | `null` | The slot chosen at the start (uncontrolled). |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `emptyState` | `ReactNode` | `"No times available"` | Shown when there are no times, for example an EmptyState with a button to the next free day. |
| `errorMessage` | `string` |  | What is wrong, while `isInvalid`. |
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for screen readers too. |
| `hourCycle` | `12 \| 24` | `what the locale uses` | 12 or 24 hours. |
| `isDisabled` | `boolean` |  | Makes every slot unavailable, while saving for example. |
| `isGrouped` | `boolean` | `from 9 times on` | Puts Morning, Afternoon and Evening above the times. |
| `isInvalid` | `boolean` |  | Shows `errorMessage`. |
| `isLoading` | `boolean` | `false` | Shows gray boxes while the times are on their way. |
| `isRequired` | `boolean` |  | Marks the field as required. |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `name` | `string` |  | Name of the field in a form. |
| `onChange` | `((value: string, slot: TimeSlot) => void)` |  | Called with the `id` of the chosen slot, and the slot itself. |
| `timeZone` | `string` | `the zone of the browser` | IANA zone the times are written in. Say in `description` which one it is when it can differ from the reader's. |
| `value` | `string` |  | The `id` of the chosen slot, or null for none (controlled). A slot that is no longer in `slots` shows as none: set it to null when the day changes. |

## Sample

Short and complete, with made-up data.

```tsx
import { TimeSlotPicker } from "@revido/kit";

export function Example() {
  return (
    <TimeSlotPicker label="Choose a time" slots={[{ start: "2026-10-12T09:00:00Z" }, { start: "2026-10-12T14:30:00Z" }]} timeZone="Europe/Amsterdam" />
  );
}
```

## Examples

### Beside a calendar

The app gives the free times of the chosen day. From nine times on they are split in morning, afternoon and evening. A day without times says so and leads to the next one.

Usage fragment · Supply the application values shown below.

```tsx
<Calendar aria-label="Day" timeZone="Europe/Amsterdam" value={day} onChange={setDay} showFooter={false} />
<TimeSlotPicker
  label="Time"
  description="Times are in Amsterdam time."
  timeZone="Europe/Amsterdam"
  slots={freeTimes.map((start) => ({ start }))}
  value={slot}
  onChange={setSlot}
  emptyState={<EmptyState density="compact" icon={CalendarX} title="No times this day" actionLabel="Next free day" onAction={goToNextFreeDay} />}
/>
```

### A line under the time

`description` says what is different about a time. `isDisabled` keeps a full one in sight.

Usage fragment · Supply the application values shown below.

```tsx
<TimeSlotPicker
  label="Workshop"
  slots={sessions.map(({ id, start, places }) => ({ id, start, description: places ? `${places} places left` : "Full", isDisabled: places === 0 }))}
  value={sessionId}
  onChange={setSessionId}
/>
```

### Loading, none and an error

While the times load it keeps their place. Without `emptyState` one line says there are none.

Usage fragment · Supply the application values shown below.

```tsx
<TimeSlotPicker label="Time" slots={data ?? []} isLoading={isLoading} />
<TimeSlotPicker label="Time" slots={slots} isRequired isInvalid={showErrors && !slot} errorMessage="Choose a time." value={slot} onChange={setSlot} />
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-foreground` — Role: contrasting text on the brand action fill tier. Text on primary fills. (oklch(1 0 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--background-control` — Resting background of every input-like control (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--control-height-md` — Shared medium control height. (var(--size-control))

## Related

- [Calendar](https://kit.revido.co/components/calendar.md)
- [TimeField](https://kit.revido.co/components/time-field.md)
- [WeeklyHoursEditor](https://kit.revido.co/components/weekly-hours-editor.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `label`, `description`, `emptyState`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "x-kit": "node",
      "description": "Visible label. Omit only when an `aria-label` names the field."
    },
    "hideRequiredMark": {
      "type": "boolean",
      "description": "Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for\nscreen readers too.",
      "default": false
    },
    "description": {
      "x-kit": "node",
      "description": "One short sentence of help under the control."
    },
    "slots": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "start": {
            "anyOf": [
              {
                "x-kit-unsupported": "Date is a runtime object, not a JSON object."
              },
              {
                "type": "string"
              },
              {
                "type": "number"
              }
            ],
            "description": "The moment it starts: a `Date`, milliseconds, or ISO text that ends in `Z` or an offset (\"2026-01-12T09:00:00+01:00\")."
          },
          "id": {
            "type": "string",
            "description": "What `value` and `onChange` use. Needed when two slots start at the same moment."
          },
          "description": {
            "x-kit": "node",
            "description": "One short line under the time: \"2 places left\"."
          },
          "isDisabled": {
            "type": "boolean",
            "description": "Shows the time but nobody can choose it."
          }
        },
        "required": [
          "start"
        ],
        "additionalProperties": false
      },
      "description": "The free times of one day, in order. Leave out the ones that are taken, or set `isDisabled` to keep them in sight."
    },
    "value": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "The `id` of the chosen slot, or null for none (controlled). A slot that is no longer in `slots` shows as none: set it to null when the day changes."
    },
    "defaultValue": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "The slot chosen at the start (uncontrolled).",
      "default": null
    },
    "timeZone": {
      "type": "string",
      "description": "IANA zone the times are written in. Say in `description` which one it is when it can differ from the reader's."
    },
    "hourCycle": {
      "type": "number",
      "enum": [
        12,
        24
      ],
      "description": "12 or 24 hours."
    },
    "isGrouped": {
      "type": "boolean",
      "description": "Puts Morning, Afternoon and Evening above the times."
    },
    "isLoading": {
      "type": "boolean",
      "description": "Shows gray boxes while the times are on their way.",
      "default": false
    },
    "emptyState": {
      "x-kit": "node",
      "description": "Shown when there are no times, for example an EmptyState with a button to the next free day.",
      "default": "No times available"
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Makes every slot unavailable, while saving for example."
    },
    "isRequired": {
      "type": "boolean",
      "description": "Marks the field as required."
    },
    "isInvalid": {
      "type": "boolean",
      "description": "Shows `errorMessage`."
    },
    "errorMessage": {
      "type": "string",
      "description": "What is wrong, while `isInvalid`."
    },
    "name": {
      "type": "string",
      "description": "Name of the field in a form."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label|labelledby)$": {
      "type": "string"
    }
  },
  "required": [
    "slots"
  ]
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
      "type": "object",
      "properties": {
        "value": {
          "type": "string"
        },
        "slot": {
          "type": "object",
          "properties": {
            "start": {
              "anyOf": [
                {
                  "x-kit-unsupported": "Date is a runtime object, not a JSON object."
                },
                {
                  "type": "string"
                },
                {
                  "type": "number"
                }
              ],
              "description": "The moment it starts: a `Date`, milliseconds, or ISO text that ends in `Z` or an offset (\"2026-01-12T09:00:00+01:00\")."
            },
            "id": {
              "type": "string",
              "description": "What `value` and `onChange` use. Needed when two slots start at the same moment."
            },
            "description": {
              "x-kit": "node",
              "description": "One short line under the time: \"2 places left\"."
            },
            "isDisabled": {
              "type": "boolean",
              "description": "Shows the time but nobody can choose it."
            }
          },
          "required": [
            "start"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "value",
        "slot"
      ],
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `time-slot-picker/sample` — A short, complete TimeSlotPicker.

## Unsupported props

- `ref` — DOM escape hatch or mounted reference; not settable.
- `slots[].start` — Date is a runtime object, not a JSON object.
- `onChange.slot.start` — Date is a runtime object, not a JSON object.
- `onChange` — Event handler; use component events/actions with an app binding.

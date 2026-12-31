# WeeklyHoursEditor

> Set the hours of a normal week: days on or off, breaks, and one day copied to others.

- Status: **beta**
- Category: Forms
- Import: `import { WeeklyHoursEditor } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/weekly-hours-editor

The hours of a normal week, for opening hours or when somebody can be booked: switch a day on or off, add hours for a
day with a break, and copy a day to others. It fills the width of its parent and stacks on a phone.

It only knows a normal week. Holidays and single days belong in a list of their own. For one time use TimeField.

With Next.js `cacheComponents` (on in new apps) wrap it in `<Suspense>`, as with TimeField.

## When to use

- Opening hours of a shop or office.
- When a person, room or vehicle can be booked.

## When not to use

- One time — use TimeField.
- Holidays and other single days — keep those in a list of their own.
- Choosing a free time — use TimeSlotPicker.

## Keyboard

- Tab — through the switch, times and buttons of each day
- Space — switch a day on or off
- ↑ / ↓ or digits — change an hour or minute

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` |  | Accessible name when there is no `label`. |
| `aria-labelledby` | `string` |  | Id of the element that names the editor. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `closedLabel` | `string` | `"Closed"` | Shown beside a day without hours. |
| `defaultHours` | `Pick<WeeklyHours, "start" \| "end">` | `{ start: "09:00", end: "17:00" }` | Hours for a day that is switched on for the first time. |
| `defaultValue` | `readonly WeeklyHours[]` | `[]` | The hours at the start (uncontrolled). |
| `description` | `ReactNode` |  | One short sentence of help, for example the time zone the hours are in. |
| `errorMessage` | `ReactNode` |  | What is wrong, for example when saving failed. |
| `firstDayOfWeek` | `"sun" \| "mon" \| "tue" \| "wed" \| "thu" \| "fri" \| "sat"` | `what the locale uses` | The first day of the list, as in Calendar. |
| `hourCycle` | `12 \| 24` | `what the locale uses` | 12 or 24 hours. |
| `isDisabled` | `boolean` | `false` | Nothing can be changed, while saving for example. |
| `isReadOnly` | `boolean` |  | Shows the hours as text. |
| `label` | `ReactNode` |  | Visible name of the editor. |
| `onChange` | `((value: WeeklyHours[]) => void)` |  | Called with all hours of the week after every change. They can overlap while somebody is typing: ask `weeklyHoursProblems` before saving. |
| `value` | `readonly WeeklyHours[]` |  | The open hours of a week (controlled). A day without hours is closed. |

## Examples

### In a settings card

Plus adds hours after a break; the copy button puts a day's hours on others. `weeklyHoursProblems` tells whether the hours can be saved.

Usage fragment · Supply the application values shown below.

```tsx
const [hours, setHours] = useState<WeeklyHours[]>([{ weekday: 1, start: "09:00", end: "17:00" }]);

<WeeklyHoursEditor label="When can people book you?" value={hours} onChange={setHours} />
<Button disabled={weeklyHoursProblems(hours).length > 0}>Save hours</Button>
```

### Until midnight, as text

`isReadOnly` shows the hours without controls. Hours until the end of the day end at `24:00`.

Usage fragment · Supply the application values shown below.

```tsx
<WeeklyHoursEditor label="Opening hours" value={[{ weekday: 5, start: "16:00", end: "24:00" }]} isReadOnly />
```

### Hours that cannot be right

The editor points out an end before its start and hours that overlap, once somebody is done with the day.

Usage fragment · Supply the application values shown below.

```tsx
<WeeklyHoursEditor label="Opening hours" value={hours} onChange={setHours} firstDayOfWeek="mon" />
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--control-height-md` — Shared medium control height. (var(--size-control))

## Related

- [TimeField](https://kit.revido.co/components/time-field.md)
- [TimeSlotPicker](https://kit.revido.co/components/time-slot-picker.md)
- [Switch](https://kit.revido.co/components/switch.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `label`, `description`, `errorMessage`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "value": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "The open hours of a week (controlled). A day without hours is closed."
    },
    "defaultValue": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "The hours at the start (uncontrolled).",
      "default": []
    },
    "label": {
      "x-kit": "node",
      "description": "Visible name of the editor."
    },
    "description": {
      "x-kit": "node",
      "description": "One short sentence of help, for example the time zone the hours are in."
    },
    "errorMessage": {
      "x-kit": "node",
      "description": "What is wrong, for example when saving failed."
    },
    "defaultHours": {
      "type": "object",
      "properties": {
        "start": {
          "$ref": "#/definitions/shared2"
        },
        "end": {
          "$ref": "#/definitions/shared3"
        }
      },
      "required": [
        "start",
        "end"
      ],
      "additionalProperties": false,
      "description": "Hours for a day that is switched on for the first time.",
      "default": {
        "start": "09:00",
        "end": "17:00"
      }
    },
    "closedLabel": {
      "type": "string",
      "description": "Shown beside a day without hours.",
      "default": "Closed"
    },
    "hourCycle": {
      "type": "number",
      "enum": [
        12,
        24
      ],
      "description": "12 or 24 hours."
    },
    "firstDayOfWeek": {
      "type": "string",
      "enum": [
        "sun",
        "mon",
        "tue",
        "wed",
        "thu",
        "fri",
        "sat"
      ],
      "description": "The first day of the list, as in Calendar."
    },
    "isReadOnly": {
      "type": "boolean",
      "description": "Shows the hours as text."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Nothing can be changed, while saving for example.",
      "default": false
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
  "definitions": {
    "shared2": {
      "type": "string",
      "description": "\"09:00\", from \"00:00\" to \"23:59\"."
    },
    "shared3": {
      "type": "string",
      "description": "\"17:00\". The end of the day is \"24:00\"; hours never run into the next day."
    },
    "shared1": {
      "type": "object",
      "properties": {
        "weekday": {
          "type": "number",
          "enum": [
            1,
            2,
            3,
            4,
            5,
            6,
            7
          ]
        },
        "start": {
          "$ref": "#/definitions/shared2"
        },
        "end": {
          "$ref": "#/definitions/shared3"
        }
      },
      "required": [
        "weekday",
        "start",
        "end"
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
    "name": "onChange",
    "payload": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "weekday": {
            "type": "number",
            "enum": [
              1,
              2,
              3,
              4,
              5,
              6,
              7
            ]
          },
          "start": {
            "type": "string",
            "description": "\"09:00\", from \"00:00\" to \"23:59\"."
          },
          "end": {
            "type": "string",
            "description": "\"17:00\". The end of the day is \"24:00\"; hours never run into the next day."
          }
        },
        "required": [
          "weekday",
          "start",
          "end"
        ],
        "additionalProperties": false
      }
    }
  }
]
```

## Candidates

- `weekly-hours-editor/until-midnight-as-text` — `isReadOnly` shows the hours without controls. Hours until the end of the day end at `24:00`.

## Unsupported props

- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.

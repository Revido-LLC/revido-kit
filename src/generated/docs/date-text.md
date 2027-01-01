# DateText

> A date or time as text: "3 hours ago" within the last week, then "30 Dec 2026". formatDate gives the same words outside a component.

- Status: **stable**
- Category: Data display
- Import: `import { DateText } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/date-text

A date or time as text, the same in every table, list and record. The full date is in its tooltip and a "3 minutes
ago" keeps counting. To choose a date use DatePicker; for text outside a component use `formatDate`.

## When to use

- Every date in a table, list, card or record: created, updated, due, paid.
- "2026-12-30" without a time, such as a due date: it stays the same day in every time zone.

## When not to use

- Choosing a date — use DatePicker.
- A history of events — use Timeline, which groups them by day.

## Keyboard

- Adds no focus stop. The full date is in the title and in the time element's dateTime.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` (required) | `DateValueInput \| null \| undefined` |  | A `Date`, ISO text or milliseconds; "2026-12-30" is a day without a time and is the same day everywhere. |
| `fallback` | `ReactNode` | `"—"` | Shown when there is no date. |
| `format` | `DateFormat` | `"auto"` | `auto`: "3 hours ago" within the last week, then "30 Dec 2026". `relative`: always counted from now. `date`, `dateTime` ("30 Dec 2026, 14:05") and `time` never change. |
| `now` | `Date \| number` |  | The moment "ago" counts from, for tests and pictures. Without it the text follows the clock. |
| `timeZone` | `string` | `the zone of the browser` | IANA zone, for example the one of the project. **Throws:** RangeError for an unknown zone: a wrong time would go unseen. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { DateText } from "@revido/kit";

export function Example() {
  return (
    <DateText value="2026-10-12T09:30:00Z" format="dateTime" timeZone="Europe/Amsterdam" />
  );
}
```

## Examples

### Formats

`auto` counts within the last week and then writes the date. The other formats never switch.

Usage fragment · Supply the application values shown below.

```tsx
<DateText value={task.updatedAt} />
<DateText value={invoice.sentAt} format="dateTime" timeZone={project.timeZone} />
```

### No date

A missing date is a dash that a screen reader hears as "No date". Say more with `fallback`.

Usage fragment · Supply the application values shown below.

```tsx
<DateText value={invoice.paidAt} />
<DateText value={task.dueDate} fallback="Not planned yet" />
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))

## Related

- [DatePicker](https://kit.revido.co/components/date-picker.md)
- [Timeline](https://kit.revido.co/components/timeline.md)
- [Amount](https://kit.revido.co/components/amount.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `fallback`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "value": {
      "anyOf": [
        {
          "x-kit-unsupported": "Date is a runtime object, not a JSON object."
        },
        {
          "type": "string"
        },
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ],
      "description": "A `Date`, ISO text or milliseconds; \"2026-12-30\" is a day without a time and is the same day everywhere."
    },
    "format": {
      "type": "string",
      "enum": [
        "auto",
        "relative",
        "date",
        "dateTime",
        "time"
      ],
      "description": "`auto`: \"3 hours ago\" within the last week, then \"30 Dec 2026\". `relative`: always counted from now. `date`,\n`dateTime` (\"30 Dec 2026, 14:05\") and `time` never change.",
      "default": "auto"
    },
    "timeZone": {
      "type": "string",
      "description": "IANA zone, for example the one of the project. Throws: RangeError for an unknown zone: a wrong time would go unseen."
    },
    "now": {
      "anyOf": [
        {
          "x-kit-unsupported": "Date is a runtime object, not a JSON object."
        },
        {
          "type": "number"
        }
      ],
      "description": "The moment \"ago\" counts from, for tests and pictures. Without it the text follows the clock."
    },
    "fallback": {
      "x-kit": "node",
      "description": "Shown when there is no date.",
      "default": "—"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "value"
  ]
}
```

## Candidates

- `date-text/sample` — A short, complete DateText.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `value` — Date is a runtime object, not a JSON object.
- `now` — Date is a runtime object, not a JSON object.

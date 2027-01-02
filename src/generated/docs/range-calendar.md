# RangeCalendar

> Calendar for picking a start and end date: cobalt caps at the ends joined
by a soft cobalt band (previewed while you hover after the first click).

- Status: **stable**
- Category: Forms
- Import: `import { RangeCalendar } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/range-calendar

Calendar for picking a start and end date: cobalt caps at the ends joined
by a soft cobalt band (previewed while you hover after the first click).
Optional quick-range presets and several months side by side; the footer
shows the length in days. Same keyboard and locale behaviour as Calendar.
In forms use DateRangePicker.

With Next.js `cacheComponents` (on in new apps) wrap it in `<Suspense>`: it reads the
current date while rendering, which stops `next build`. See "Next.js Cache Components" in the README.

## When to use

- Use RangeCalendar in Calendar.

## When not to use

- Use Calendar for the full pattern.

## Keyboard

- Arrows — day / week
- Page Up / Page Down — month
- Home / End — week edges
- Enter — select
- Esc — leave the month / year picker

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `errorMessage` | `string` |  | Shown under the grid while the value is invalid. |
| `presets` | `boolean \| RangePreset[]` |  | Quick ranges on the left (two columns above the month on phones). `true` uses `defaultRangePresets` (Today, Last 7/30 days, This/Last month, This quarter, Year to date); built-in labels use the Kit message catalog; custom list labels remain app owned. |
| `showFooter` | `boolean` | `true` | The "Today" button and selection summary under the grid. Default true. |
| `size` | `CalendarSize` | `"md"` | On touch screens every button is 44px, and so are the days of one month where the screen has the room. With several months, `md` (default) keeps 36px days and `lg` makes them 44px too. |
| `timeZone` | `string` | `the zone of the value, else of the browser` | IANA zone that decides which day is today, for example the one of the shop being booked. |
| `visibleMonths` | `1 \| 2 \| 3` | `1` | Months shown side by side (1–3), or below each other where the place is too narrow, such as on a phone. Default 1. |
| `commitBehavior` | `"clear" \| "reset" \| "select"` | `'select'` | Controls the behavior when a pointer is released outside the calendar or a blur occurs mid selection: - `clear`: clear the currently selected range of dates. - `reset`: reset the selection to the previously selected range of dates. - `select`: select the currently hovered range of dates. |
| `createCalendar` | `((identifier: CalendarIdentifier) => Calendar)` |  | A function to create a new [Calendar](https://react-spectrum.adobe.com/internationalized/date/Calendar.html) object for a given calendar identifier. If not provided, the `createCalendar` function from `@internationalized/date` will be used. |
| `defaultValue` | `RangeValue<T>` |  | The default value (uncontrolled). |
| `onChange` | `((value: RangeValue<MappedDateValue<T>>) => void)` |  | Handler that is called when the value changes. |
| `render` | `DOMRenderFunction<"div", RangeCalendarRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `value` | `RangeValue<T>` |  | The current value (controlled). |

See [Calendar](https://kit.revido.co/components/calendar.md) for the complete composition.

## Examples

### Range with presets

Shows RangeCalendar in the Calendar pattern. Use it when composing that part of Calendar.

Usage fragment · Supply the application values shown below.

```tsx
<RangeCalendar aria-label="Reporting period" visibleMonths={2} presets value={range} onChange={setRange} />
// Your own (translated) presets:
<RangeCalendar presets={[{ label: "Deze week", range: (t) => ({ start: startOfWeek(t, "nl-NL"), end: t }) }]} />
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-foreground` — Role: contrasting text on the brand action fill tier. Text on primary fills. (oklch(1 0 75))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--background-selected` — Selected rows and items. Accent-tinted, translucent. (oklch(0.548 0.205 269.41 / 12%) / dark oklch(0.548 0.205 269.41 / 22%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--foreground-quaternary` — Disabled text and decorative icons only. Fails AA on purpose: never use it for text someone must read. (oklch(0.6 0.0077 75) / dark oklch(0.5 0.008 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--radius-button` — Buttons, icon buttons, segmented tabs and button toolbars. As round as fields unless the theme sets radius.button; 9999 is a full pill. (0.5rem)
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)

## Related

- [DatePicker](https://kit.revido.co/components/date-picker.md)
- [DateRangePicker](https://kit.revido.co/components/date-range-picker.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "timeZone": {
      "type": "string",
      "description": "IANA zone that decides which day is today, for example the one of the shop being booked."
    },
    "size": {
      "type": "string",
      "enum": [
        "md",
        "lg"
      ],
      "description": "On touch screens every button is 44px, and so are the days of one month where the screen has the room. With several months, `md` (default) keeps 36px days and `lg` makes them 44px too.",
      "default": "md"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "errorMessage": {
      "type": "string",
      "description": "Shown under the grid while the value is invalid."
    },
    "visibleMonths": {
      "type": "number",
      "enum": [
        1,
        2,
        3
      ],
      "description": "Months shown side by side (1–3), or below each other where the place is too narrow, such as on a phone. Default 1.",
      "default": 1
    },
    "showFooter": {
      "type": "boolean",
      "description": "The \"Today\" button and selection summary under the grid. Default true.",
      "default": true
    },
    "presets": {
      "anyOf": [
        {
          "type": "boolean",
          "const": false
        },
        {
          "type": "boolean",
          "const": true
        },
        {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "label": {
                "type": "string"
              },
              "range": {
                "x-kit-unsupported": "Function or render prop; needs app code.",
                "description": "Start and end of the range, given today's date."
              }
            },
            "required": [
              "label",
              "range"
            ],
            "additionalProperties": false
          }
        }
      ],
      "description": "Quick ranges on the left (two columns above the month on phones). `true` uses `defaultRangePresets`\n(Today, Last 7/30 days, This/Last month, This quarter, Year to date);\nbuilt-in labels use the Kit message catalog; custom list labels remain app owned."
    },
    "id": {
      "type": "string"
    },
    "value": {
      "$ref": "#/definitions/shared1"
    },
    "defaultValue": {
      "$ref": "#/definitions/shared1"
    },
    "isDisabled": {
      "type": "boolean",
      "default": false
    },
    "isReadOnly": {
      "type": "boolean",
      "default": false
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "definitions": {
    "shared3": {
      "x-kit-unsupported": "Unresolved generic T requires an app binding.",
      "description": "The start value of the range."
    },
    "shared4": {
      "x-kit-unsupported": "Unresolved generic T requires an app binding.",
      "description": "The end value of the range."
    },
    "shared2": {
      "type": "object",
      "properties": {
        "start": {
          "$ref": "#/definitions/shared3"
        },
        "end": {
          "$ref": "#/definitions/shared4"
        }
      },
      "required": [
        "start",
        "end"
      ],
      "additionalProperties": false
    },
    "shared1": {
      "anyOf": [
        {
          "$ref": "#/definitions/shared2"
        },
        {
          "type": "null"
        }
      ]
    }
  }
}
```

## Candidates

- `range-calendar/time-off-dates` — Leave the range calendar open when people compare several start and end dates.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `presets[].range` — Function or render prop; needs app code.
- `value.start` — Unresolved generic T requires an app binding.
- `value.end` — Unresolved generic T requires an app binding.
- `defaultValue.start` — Unresolved generic T requires an app binding.
- `defaultValue.end` — Unresolved generic T requires an app binding.

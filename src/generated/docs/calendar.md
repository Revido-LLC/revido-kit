# Calendar

> Month grid for one date or a range; click the title to jump months and years, quick-range presets and side-by-side months for periods.

- Status: **stable**
- Category: Forms
- Import: `import { Calendar, RangeCalendar } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/calendar

A month grid for picking one date. Click the month/year title to choose a
month, then its year header to jump years; week start, weekday and month names
follow the locale (KitProvider `locale`). Today is cobalt with a dot, the
selection a cobalt cap; a footer shows the choice and a Today shortcut.
Arrow keys move by day/week, Page Up/Down by month, Esc leaves a picker.

For a language the browser has no names for (it then shows "M12" or English),
translate the month and weekday lists in the Kit's messages.

Use inline when the date is the main input (scheduling). In forms use
DatePicker, which opens this in a popover. Values are
`@internationalized/date` objects; the Kit re-exports `parseDate`, `today`,
`getLocalTimeZone` and friends (`parseDate("2026-10-10")`, `today(tz)`).

With Next.js `cacheComponents` (on in new apps) wrap it in `<Suspense>`: it reads the
current date while rendering, which stops `next build`. See "Next.js Cache Components" in the README.

## When to use

- Inline date picking where the calendar is the main input (scheduling, availability).
- Reporting periods: RangeCalendar with `presets` and `visibleMonths={2}`.

## When not to use

- Dates inside forms — use DatePicker / DateRangePicker (they open this in a popover).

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
| `showFooter` | `boolean` | `true` | The "Today" button and selection summary under the grid. Default true. |
| `size` | `CalendarSize` | `"md"` | On touch screens every button is 44px, and so are the days of one month where the screen has the room. With several months, `md` (default) keeps 36px days and `lg` makes them 44px too. |
| `timeZone` | `string` | `the zone of the value, else of the browser` | IANA zone that decides which day is today, for example the one of the shop being booked. |
| `visibleMonths` | `1 \| 2 \| 3` | `1` | Months shown side by side (1–3), or below each other where the place is too narrow, such as on a phone. Default 1. |
| `createCalendar` | `((identifier: CalendarIdentifier) => Calendar)` |  | A function to create a new [Calendar](https://react-spectrum.adobe.com/internationalized/date/Calendar.html) object for a given calendar identifier. If not provided, the `createCalendar` function from `@internationalized/date` will be used. |
| `defaultValue` | `T` |  | The default value (uncontrolled). |
| `onChange` | `((value: MappedDateValue<T>) => void)` |  | Handler that is called when the value changes. |
| `render` | `DOMRenderFunction<"div", CalendarRenderProps<"single">>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `value` | `T` |  | The current value (controlled). |

## Examples

### Single date (nl-NL)

Today has a cobalt number and dot, or an inner ring when selected; Monday starts the week in nl-NL.

Usage fragment · Supply the application values shown below.

```tsx
<Calendar aria-label="Due date" value={date} onChange={setDate} />
```

### Jump to a month or year

Click the month/year title, then the year in the month picker header. Picking a year opens its months; Esc goes back to the days.

Usage fragment · Supply the application values shown below.

```tsx
<Calendar aria-label="Start date" value={date} onChange={setDate} />
```

### Range with presets

Two months side by side, quick ranges on the left; the band previews while you hover after the first click.

Usage fragment · Supply the application values shown below.

```tsx
<RangeCalendar aria-label="Reporting period" visibleMonths={2} presets value={range} onChange={setRange} />
// Your own (translated) presets:
<RangeCalendar presets={[{ label: "Deze week", range: (t) => ({ start: startOfWeek(t, "nl-NL"), end: t }) }]} />
```

### Constraints

`minValue` and `isDateUnavailable` (weekends struck through); months before the minimum are disabled in the month picker.

Usage fragment · Supply the application values shown below.

```tsx
<Calendar minValue={today(tz)} isDateUnavailable={(d) => isWeekend(d, locale)} />
```

### Project start date

Keep the calendar open on the page when choosing a date is the main task.

Usage fragment · Supply the application values shown below.

```tsx
<Calendar aria-label="Project start date" />
```

### Time off dates

Leave the range calendar open when people compare several start and end dates.

Usage fragment · Supply the application values shown below.

```tsx
<RangeCalendar aria-label="Time off dates" />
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
    },
    "selectionMode": {
      "type": "string",
      "const": "single",
      "default": "single"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "definitions": {
    "shared1": {
      "anyOf": [
        {
          "x-kit-unsupported": "Unresolved generic T requires an app binding."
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

- `calendar/project-start-date` — Keep the calendar open on the page when choosing a date is the main task.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `value` — Unresolved generic T requires an app binding.
- `defaultValue` — Unresolved generic T requires an app binding.

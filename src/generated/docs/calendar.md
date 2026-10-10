# Calendar

> Month grid for one date; locale-aware week start, cobalt today marker and selection. RangeCalendar picks a period.

- Status: **beta**
- Category: Forms
- Import: `import { Calendar, RangeCalendar } from "@revido-llc/kit";`
- Live docs: /design/components/calendar

A month grid for picking one date. Week start, weekday names and month
names follow the locale (KitProvider `locale`); today is marked in cobalt
with a dot; the selection is a cobalt fill. Arrow keys move by day/week,
Page Up/Down by month, Home/End to week edges.

Use inline when the date is the main input (scheduling). In forms use
DatePicker, which opens this in a popover. Values are
`@internationalized/date` objects (`parseDate("2026-10-10")`, `today(tz)`).

## When to use

- Inline date picking where the calendar is the main input (scheduling, availability).

## When not to use

- Dates inside forms — use DatePicker / DateRangePicker (they open this in a popover).

## Keyboard

- Arrows — day / week
- Page Up / Page Down — month
- Home / End — week edges
- Enter — select

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  |  |
| `errorMessage` | `string` |  | Shown under the grid while the value is invalid. |
| `createCalendar` | `((identifier: CalendarIdentifier) => Calendar)` |  | A function to create a new [Calendar](https://react-spectrum.adobe.com/internationalized/date/Calendar.html) object for a given calendar identifier. If not provided, the `createCalendar` function from `@internationalized/date` will be used. |
| `defaultValue` | `T` |  | The default value (uncontrolled). |
| `onChange` | `((value: MappedDateValue<T>) => void)` |  | Handler that is called when the value changes. |
| `render` | `DOMRenderFunction<"div", CalendarRenderProps<"single">>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `value` | `T` |  | The current value (controlled). |
| `visibleDuration` | `DateDuration` | `{ months: 1 }` | The amount of days that will be displayed at once. This affects how pagination works. |

## Examples

### Single date

Today is cobalt with a dot; Monday starts the week in nl-NL.

```tsx
<Calendar aria-label="Due date" value={date} onChange={setDate} />
```

### Range

```tsx
<RangeCalendar aria-label="Sprint" value={range} onChange={setRange} />
```

### Constraints

`minValue` and `isDateUnavailable` (weekends struck through).

```tsx
<Calendar minValue={today(tz)} isDateUnavailable={(d) => isWeekend(d, locale)} />
```

## Tokens

- `--primary` — Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-foreground` — Text on primary fills. (oklch(1 0 75))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [DatePicker](/design/components/date-picker.md)
- DateRangePicker (not in the Kit yet)

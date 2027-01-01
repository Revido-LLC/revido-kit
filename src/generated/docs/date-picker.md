# DatePicker

> Date field with typeable, locale-ordered segments and a calendar popover. DateRangePicker does periods.

- Status: **stable**
- Category: Forms
- Import: `import { DatePicker, DateRangePicker } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/date-picker

A date field with typeable, locale-ordered segments (dd-mm-jjjj in nl-NL),
optionally shown as "Sep 26th, 2026" or "26 Sep 2026" when not editing
(`displayFormat`), and a calendar popover. 32px, 6px radius. Values are
`@internationalized/date` objects; `minValue`, `maxValue` and
`isDateUnavailable` constrain both typing and the calendar.

For a language the browser has no data for, translate the month and weekday lists,
the pattern `{month}/{day}/{year}`, `dd`, `mm`, `yyyy`, `Previous` and `Next` in the
Kit's messages.

Use for single dates in forms and filters (due date, invoice date). For a
period use DateRangePicker; for an always-visible month use Calendar.
For local timestamps use parseDateTime with granularity="minute" and the
numeric display format; timestamp/timezone conversion stays in the app.

With Next.js `cacheComponents` (on in new apps) wrap it in `<Suspense>`: it reads the
current date while rendering, which stops `next build`. See "Next.js Cache Components" in the README.

## When to use

- Dates in forms and filters (due date, invoice date).
- Periods — DateRangePicker.

## When not to use

- An always-visible month — use Calendar.
- Relative choices (“Next week”) — use Select.

## Keyboard

- Ghost: Enter / Space / ↓ — open calendar and date fields
- ↑ / ↓ — change segment
- Type digits — fill segment
- ← / → — move between segments
- Enter in popover fields — done
- Escape — close and return focus
- Outline: Alt + ↓ — open calendar

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  | Classes for the root (label + field + help). Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `controlClassName` | `string` |  | Classes for the bordered field. |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `displayFormat` | `DisplayFormat` | `"numeric"` | How the chosen date reads when the field isn't being edited. `numeric` (default): the typeable segments in locale order (dd-mm-jjjj in nl-NL). `month-day`: "Sep 26th, 2026" (ordinal suffix in English locales only). `day-month`: "26 Sep 2026". Outline fields expose segments on focus; ghost controls open a popover containing the typeable segments. |
| `emptyLabel` | `string` |  | Empty ghost trigger text; typing is available inside the popover. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for screen readers too. |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `onCommit` | `((value: DateValue) => void)` |  | Final value when ghost editing closes, including calendar selection and Clear. |
| `shape` | `ControlShape` | `"control"` | Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. Ignored by the ghost variant. |
| `size` | `ControlSize` | `"md"` | `sm`/`compact` 28px, `md` 32px (default) or `lg` 40px. On touch screens the days and arrows are 44px where the screen has the room; with `lg` also in two months, and the calendar button is. |
| `suffix` | `ReactNode` |  | Quiet context inside the control, before its calendar action (for example Auto). |
| `variant` | `"default" \| "outline" \| "subtle" \| "ghost"` | `"default"` | Shared default/subtle/ghost control surface. `outline` is a compatibility alias of default. |
| `autoComplete` | `string` |  | Describes the type of autocomplete functionality the input should provide if any. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefautocomplete). |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `defaultValue` | `T` |  | The default value (uncontrolled). |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isInvalid` | `boolean` |  | Whether the input value is invalid. |
| `isReadOnly` | `boolean` |  | Whether the input can be selected but not changed by the user. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `name` | `string` |  | The name of the input element, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefname). |
| `onChange` | `((value: MappedDateValue<T>) => void)` |  | Handler that is called when the value changes. |
| `render` | `DOMRenderFunction<"div", DatePickerRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `validate` | `((value: MappedDateValue<T>) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |
| `value` | `T` |  | The current value (controlled). |

## Examples

### Dates and local timestamps

CalendarDateTime supplies time segments with minute granularity. Keep existing timestamp-to-local conversion in the app; use numeric display to retain the visible time.

Usage fragment · Supply the application values shown below.

```tsx
import { DatePicker, parseDateTime, type CalendarDateTime } from "@revido/kit";
// Preserve the app's timestamp ↔ local conversion; parseDateTime accepts no timezone suffix.
const value: CalendarDateTime | null = localValue ? parseDateTime(localValue) : null;
<DatePicker label="Introduction at" value={value} granularity="minute" hourCycle={24}
  onChange={(next) => persistLocalDateTime(next?.toString() ?? null)} />
```

### Display formats

The field keeps this format while you edit it: the day, month name and year segments stay in the same order with the same separators, so focusing it never reflows the date. The calendar button always sits at the far end.

Usage fragment · Supply the application values shown below.

```tsx
<DatePicker label="Due" displayFormat="month-day" defaultValue={parseDate("2026-09-26")} />
```

### Range

Shows range with DatePicker. Use it for dates in forms and filters (due date, invoice date).

Usage fragment · Supply the application values shown below.

```tsx
<DateRangePicker label="Reporting period" value={range} onChange={setRange} />
```

### Range display formats

Switch between numeric, month-first, and day-first display while keeping the selected period.

Runnable example

```tsx
"use client";

import { parseDate } from "@internationalized/date";
import { useState } from "react";
import { I18nProvider } from "react-aria-components";
import { DateRangePicker, SegmentedControl } from "@revido/kit";

const PERIOD = { start: parseDate("2026-10-01"), end: parseDate("2026-10-31") };
const RANGE_FORMATS = [
  {value: "numeric", label: "Numeric"},
  {value: "month-day", label: "Month first"},
  {value: "day-month", label: "Day first"},
] as const;

export default function RangeFormats() {
  const [format, setFormat] = useState<(typeof RANGE_FORMATS)[number]["value"]>("numeric");
  return <I18nProvider locale="en-US">
    <div className="flex max-w-full flex-col items-start gap-3">
      <DateRangePicker label="Reporting period" defaultValue={PERIOD} displayFormat={format} />
      <SegmentedControl aria-label="Date display format" value={format} onChange={setFormat} options={RANGE_FORMATS} />
    </div>
  </I18nProvider>;
}
```

### Compact and invalid

Shows compact and invalid with DatePicker. Use it for dates in forms and filters (due date, invoice date).

Usage fragment · Supply the application values shown below.

```tsx
<DatePicker aria-label="Start" size="compact" />
<DatePicker label="Deadline" minValue={start} errorMessage="Pick a date after the start." />
```

### Report period

Say what the range affects in the description, so people know what will change.

Usage fragment · Supply the application values shown below.

```tsx
<DateRangePicker label="Report period" description="Applies to every chart on this page." />
```

### Ghost rail values

Press the value to open date fields above the calendar. Clear or Done closes the popover; Escape returns focus.

Usage fragment · Supply the application values shown below.

```tsx
<DatePicker aria-label="QA due" variant="ghost" emptyLabel="Add date" size="compact" suffix={<span className="text-2xs text-foreground-tertiary">Auto</span>} />
<DateRangePicker aria-label="Dates" variant="ghost" size="compact" />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--size-control` — Default control height. (2rem)

## Related

- [Calendar](https://kit.revido.co/components/calendar.md)
- [RangeCalendar](https://kit.revido.co/components/range-calendar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `suffix`, `label`, `description`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "className": {
      "type": "string",
      "description": "Classes for the root (label + field + help). Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "controlClassName": {
      "type": "string",
      "description": "Classes for the bordered field."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "`sm`/`compact` 28px, `md` 32px (default) or `lg` 40px. On touch screens the days and arrows are 44px where the screen has the room; with `lg` also in two months, and the calendar button is.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "outline",
        "subtle",
        "ghost"
      ],
      "description": "Shared default/subtle/ghost control surface. `outline` is a compatibility alias of default.",
      "default": "default"
    },
    "shape": {
      "type": "string",
      "enum": [
        "control",
        "button",
        "pill"
      ],
      "description": "Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. Ignored by the ghost variant.",
      "default": "control"
    },
    "emptyLabel": {
      "type": "string",
      "description": "Empty ghost trigger text; typing is available inside the popover."
    },
    "suffix": {
      "x-kit": "node",
      "description": "Quiet context inside the control, before its calendar action (for example Auto)."
    },
    "displayFormat": {
      "type": "string",
      "enum": [
        "numeric",
        "month-day",
        "day-month"
      ],
      "description": "How the chosen date reads when the field isn't being edited.\n`numeric` (default): the typeable segments in locale order (dd-mm-jjjj in nl-NL).\n`month-day`: \"Sep 26th, 2026\" (ordinal suffix in English locales only).\n`day-month`: \"26 Sep 2026\".\nOutline fields expose segments on focus; ghost controls open a popover\ncontaining the typeable segments.",
      "default": "numeric"
    },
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
    "errorMessage": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "x-kit-unsupported": "Function or render prop; needs app code."
        }
      ],
      "description": "Error text shown while the field is invalid (or a function of the validation result)."
    },
    "id": {
      "type": "string"
    },
    "name": {
      "type": "string"
    },
    "form": {
      "type": "string"
    },
    "isRequired": {
      "type": "boolean"
    },
    "isDisabled": {
      "type": "boolean"
    },
    "isReadOnly": {
      "type": "boolean"
    },
    "value": {
      "$ref": "#/definitions/shared1"
    },
    "defaultValue": {
      "$ref": "#/definitions/shared1"
    },
    "isOpen": {
      "type": "boolean"
    },
    "defaultOpen": {
      "type": "boolean"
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

### Events

```json
[
  {
    "name": "onCommit",
    "payload": {
      "anyOf": [
        {
          "x-kit-unsupported": "CalendarDate is a runtime object, not a JSON object."
        },
        {
          "x-kit-unsupported": "CalendarDateTime is a runtime object, not a JSON object."
        },
        {
          "x-kit-unsupported": "ZonedDateTime is a runtime object, not a JSON object."
        },
        {
          "type": "null"
        }
      ]
    }
  },
  {
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `date-picker/compact-and-invalid#compact` — Shows compact and invalid with DatePicker. Use it for dates in forms and filters (due date, invoice date).

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onCommit.payload` — CalendarDate is a runtime object, not a JSON object.
- `onCommit.payload` — CalendarDateTime is a runtime object, not a JSON object.
- `onCommit.payload` — ZonedDateTime is a runtime object, not a JSON object.
- `onCommit` — Event handler; use component events/actions with an app binding.
- `errorMessage` — Function or render prop; needs app code.
- `value` — Unresolved generic T requires an app binding.
- `defaultValue` — Unresolved generic T requires an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.

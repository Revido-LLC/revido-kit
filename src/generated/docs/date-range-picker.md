# DateRangePicker

> Start and end date segments in one field with a range-calendar popover.

- Status: **stable**
- Category: Forms
- Import: `import { DateRangePicker } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/date-range-picker

Start and end date segments in one field with a range-calendar popover.
Use for periods (reporting ranges, leave, sprint dates).
Phones show one month with quick ranges above; larger forms show two months.

With Next.js `cacheComponents` (on in new apps) wrap it in `<Suspense>`: it reads the
current date while rendering, which stops `next build`. See "Next.js Cache Components" in the README.

## When to use

- Use DateRangePicker in DatePicker.

## When not to use

- Use DatePicker for the full pattern.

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
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `controlClassName` | `string` |  | Placement classes for the control, such as a width. |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `displayFormat` | `DisplayFormat` | `"numeric"` | How the chosen date reads when the field isn't being edited. `numeric` (default): the typeable segments in locale order (dd-mm-jjjj in nl-NL). `month-day`: "Sep 26th, 2026" (ordinal suffix in English locales only). `day-month`: "26 Sep 2026". Outline fields expose segments on focus; ghost controls open a popover containing the typeable segments. |
| `emptyLabel` | `string` |  | Empty ghost trigger text; typing is available inside the popover. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for screen readers too. |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `shape` | `ControlShape` | `"control"` | Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. Ignored by the ghost variant. |
| `size` | `ControlSize` | `"md"` | `sm`/`compact` 28px, `md` 32px (default) or `lg` 40px. On touch screens the days and arrows are 44px where the screen has the room; with `lg` also in two months, and the calendar button is. |
| `variant` | `"default" \| "outline" \| "subtle" \| "ghost"` | `"default"` | Shared default/subtle/ghost control surface. `outline` is a compatibility alias of default. |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `defaultValue` | `RangeValue<T>` |  | The default value (uncontrolled). |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isInvalid` | `boolean` |  | Whether the input value is invalid. |
| `isReadOnly` | `boolean` |  | Whether the input can be selected but not changed by the user. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `onChange` | `((value: RangeValue<MappedDateValue<T>>) => void)` |  | Handler that is called when the value changes. |
| `render` | `DOMRenderFunction<"div", DateRangePickerRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `validate` | `((value: RangeValue<MappedDateValue<T>>) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |
| `value` | `RangeValue<T>` |  | The current value (controlled). |

## Examples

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

- Slots: `label`, `description`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "controlClassName": {
      "type": "string",
      "description": "Placement classes for the control, such as a width."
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

### Events

```json
[
  {
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `date-range-picker/report-period` — Say what the range affects in the description, so people know what will change.
- `date-range-picker/ghost-rail-values#ghost-2` — Press the value to open date fields above the calendar. Clear or Done closes the popover; Escape returns focus.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `errorMessage` — Function or render prop; needs app code.
- `value.start` — Unresolved generic T requires an app binding.
- `value.end` — Unresolved generic T requires an app binding.
- `defaultValue.start` — Unresolved generic T requires an app binding.
- `defaultValue.end` — Unresolved generic T requires an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.

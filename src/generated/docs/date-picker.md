# DatePicker

> Date field with typeable, locale-ordered segments and a calendar popover. DateRangePicker does periods.

- Status: **stable**
- Category: Forms
- Import: `import { DatePicker, DateRangePicker } from "@revido-llc/kit";`
- Live docs: /design/components/date-picker

A date field with typeable, locale-ordered segments (dd-mm-jjjj in nl-NL),
optionally shown as "Sep 26th, 2026" or "26 Sep, 2026" when not editing
(`displayFormat`), and a calendar popover. 32px, 6px radius. Values are
`@internationalized/date` objects; `minValue`, `maxValue` and
`isDateUnavailable` constrain both typing and the calendar.

Use for single dates in forms and filters (due date, invoice date). For a
period use DateRangePicker; for an always-visible month use Calendar.

## When to use

- Dates in forms and filters (due date, invoice date).
- Periods — DateRangePicker.

## When not to use

- An always-visible month — use Calendar.
- Relative choices (“Next week”) — use Select.

## Keyboard

- ↑ / ↓ — change segment
- Type digits — fill segment
- ← / → — move between segments
- Alt + ↓ — open calendar

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  | Classes for the root (label + field + help). |
| `controlClassName` | `string` |  | Classes for the bordered field. |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `displayFormat` | `DisplayFormat` | `"numeric"` | How the chosen date reads when the field isn't being edited. `numeric` (default): the typeable segments in locale order (dd-mm-jjjj in nl-NL). `month-day`: "Sep 26th, 2026" (ordinal suffix in English locales only). `day-month`: "26 Sep, 2026". Focusing the field always shows the typeable segments, so typing and screen readers work the same in every format. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `size` | `FieldSize` | `"md"` | `md` 32px (default) or `compact` 28px. |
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
| `validate` | `((value: MappedDateValue<T>) => true \| ValidationError)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |
| `value` | `T` |  | The current value (controlled). |

## Examples

### Date (nl-NL)

```tsx
<DatePicker label="Due date" value={date} onChange={setDate} />
```

### Display formats

Shown when the field isn't being edited; focus it to type.

```tsx
<DatePicker label="Due" displayFormat="month-day" defaultValue={parseDate("2026-09-26")} />
```

### Range

```tsx
<DateRangePicker label="Reporting period" value={range} onChange={setRange} />
```

### Compact and invalid

```tsx
<DatePicker aria-label="Start" size="compact" />
<DatePicker label="Deadline" minValue={start} errorMessage="Pick a date after the start." />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Form control border. (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 12%))
- `--primary` — Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--popover` — Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control` — Default control height. (2rem)

## Related

- [Calendar](/design/components/calendar.md)
- RangeCalendar (not in the Kit yet)

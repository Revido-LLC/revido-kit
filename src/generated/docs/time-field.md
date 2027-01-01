# TimeField

> A labelled time-of-day field with editable hour, minute and second segments.

- Status: **beta**
- Category: Forms
- Import: `import { TimeField } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/time-field

A time-of-day field with editable hour, minute and optional second segments,
a visible label and help/error rows. 32px, 6px radius.

Use for a clock time in a form (opening hours, an appointment, a reminder).
Segment names ("hour", "minute") follow the locale. For a language the browser
does not know, translate `Hour`, `Minute`, `Second` and `AM/PM` in the Kit's messages.
For a date with a time use DatePicker with `granularity`; for a duration use
NumberField with a unit.

With Next.js `cacheComponents` (on in new apps) wrap it in `<Suspense>`: it reads the
current date while rendering, which stops `next build`. See "Next.js Cache Components" in the README.

## When to use

- A clock time in a form: opening hours, an appointment, a reminder.
- Editing just the time part of a value the app owns.

## When not to use

- A date with a time — use DatePicker with `granularity`.
- A duration or elapsed time — use NumberField with a unit.

## Keyboard

- ↑ / ↓ — change the focused segment
- Type digits — fill a segment
- ← / → — move between segments

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  | Classes for the root (label + field + help). Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `controlClassName` | `string` |  | Classes for the bordered field frame. |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `granularity` | `"hour" \| "minute" \| "second"` |  | Which segments show: hour only, hour and minute (default), or hour, minute and second. |
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for screen readers too. |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `shouldForceLeadingZeros` | `boolean` |  | Always show two digits for the hour (`09:30`, not `9:30`). By default the locale decides. |
| `size` | `ControlSize` | `"md"` | `md` 32px (default), `sm`/`compact` 28px or `lg` 40px. On touch screens every segment of `lg` is at least 44px wide and high. |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `defaultValue` | `T` |  | The default value (uncontrolled). |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isInvalid` | `boolean` |  | Whether the input value is invalid. |
| `isReadOnly` | `boolean` |  | Whether the input can be selected but not changed by the user. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `name` | `string` |  | The name of the input element, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefname). |
| `onChange` | `((value: MappedTimeValue<T>) => void)` |  | Handler that is called when the value changes. |
| `render` | `DOMRenderFunction<"div", DateFieldRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `validate` | `((value: MappedTimeValue<T>) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |
| `value` | `T` |  | The current value (controlled). |

## Sample

Short and complete, with made-up data.

```tsx
import { TimeField } from "@revido/kit";

export function Example() {
  return (
    <TimeField label="Start time" description="In your own time zone" />
  );
}
```

## Examples

### Labelled time

A visible label, an optional description and the editable segments. `parseTime`, also from `@revido/kit`, makes the value from a text such as `09:30`.

Usage fragment · Supply the application values shown below.

```tsx
const [time, setTime] = useState<Time | null>(parseTime("09:30"));

<TimeField label="Starts at" description="Local time" value={time} onChange={setTime} />
```

### Granularity

Show only the hour, the hour and minute (default), or seconds too.

Usage fragment · Supply the application values shown below.

```tsx
<TimeField label="Hour" granularity="hour" value={time} onChange={setTime} />
<TimeField label="Minute" granularity="minute" value={time} onChange={setTime} />
<TimeField label="Second" granularity="second" value={time} onChange={setTime} />
```

### 24-hour clock and sizes

`hourCycle={24}` removes the day period; `size` follows the shared control heights.

Usage fragment · Supply the application values shown below.

```tsx
<TimeField label="Starts at" hourCycle={24} value={time} onChange={setTime} />
<TimeField label="Compact" size="sm" value={time} onChange={setTime} />
```

### Invalid

`isInvalid` with `errorMessage` keeps the message tied to the field through `aria-describedby`.

Usage fragment · Supply the application values shown below.

```tsx
<TimeField label="Starts at" isInvalid errorMessage="Pick a time within opening hours." value={time} onChange={setTime} />
```

## Tokens

- `--background-control` — Resting background of every input-like control (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--control-height-md` — Shared medium control height. (var(--size-control))

## Related

- [DatePicker](https://kit.revido.co/components/date-picker.md)
- [NumberField](https://kit.revido.co/components/number-field.md)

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
    "className": {
      "type": "string",
      "description": "Classes for the root (label + field + help). Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "controlClassName": {
      "type": "string",
      "description": "Classes for the bordered field frame."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "`md` 32px (default), `sm`/`compact` 28px or `lg` 40px. On touch screens every segment of `lg` is at least 44px wide and high.",
      "default": "md"
    },
    "granularity": {
      "type": "string",
      "enum": [
        "hour",
        "minute",
        "second"
      ],
      "description": "Which segments show: hour only, hour and minute (default), or hour, minute and second."
    },
    "shouldForceLeadingZeros": {
      "type": "boolean",
      "description": "Always show two digits for the hour (`09:30`, not `9:30`). By default the locale decides."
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

- `time-field/sample` — A short, complete TimeField.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `errorMessage` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `value` — Unresolved generic T requires an app binding.
- `defaultValue` — Unresolved generic T requires an app binding.

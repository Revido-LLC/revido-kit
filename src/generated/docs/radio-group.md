# RadioGroup

> Pick exactly one of a few visible options; 16px circles that fill cobalt with a white dot.

- Status: **stable**
- Category: Forms
- Import: `import { RadioGroup, Radio, RadioGroupItem } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/radio-group

Pick exactly one of a few visible options (2–5). Arrow keys move and select.

Use when every option should be visible at once (rule types, destinations).
For more options or tight space use Select; for on/off use Switch or
Checkbox; for switching views use segmented Tabs.

Accepts the Radix props of the older wrapper (`value`, `defaultValue`,
`onValueChange`, `disabled`) so `components/ui/radio-group` can re-export it.
Without a `label`/`description` the root is a plain `grid gap-2` around the
children, exactly like the old Radix wrapper.

On touch screens the options of a group with a label or description stand further apart, and each is 44px high to
press. In a plain group they stay where the app puts them and reach 4px above and below themselves.

## When to use

- 2–5 mutually exclusive options that should all be visible (rule type, destination).

## When not to use

- More options or tight space — use Select.
- On/off — use Switch or Checkbox.
- Switching views — use segmented Tabs.

## Keyboard

- Arrow keys — move and select
- Tab — into / out of the group

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  | `Radio` elements (or `RadioGroupItem` + your own `<label htmlFor>`). |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `defaultValue` | `string` |  | The initially selected value (uncontrolled). |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `disabled` | `boolean` |  | Radix compatibility: prefer `isDisabled`. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for screen readers too. |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `onChange` | `((value: string) => void)` |  | Called with the newly selected value. |
| `onValueChange` | `((value: string) => void)` |  | Radix compatibility: prefer `onChange`. |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Column (default) or row. Arrow keys follow the orientation. |
| `required` | `boolean` |  | Radix compatibility: prefer `isRequired`. |
| `value` | `string` |  | The selected value (controlled). |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isInvalid` | `boolean` |  | Whether the input value is invalid. |
| `isReadOnly` | `boolean` |  | Whether the input can be selected but not changed by the user. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `name` | `string` |  | The name of the input element, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefname). |
| `render` | `DOMRenderFunction<"div", RadioGroupRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `validate` | `((value: string) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |

## Examples

### Basic

Shows a basic RadioGroup configuration. Use it for 2–5 mutually exclusive options that should all be visible (rule type, destination).

Usage fragment · Supply the application values shown below.

```tsx
<RadioGroup label="Billing" value={billing} onChange={setBilling}>
  <Radio value="hourly">Hourly</Radio>
  <Radio value="fixed">Fixed price</Radio>
</RadioGroup>
```

### With descriptions

Shows with descriptions with RadioGroup. Use it for 2–5 mutually exclusive options that should all be visible (rule type, destination).

Usage fragment · Supply the application values shown below.

```tsx
<Radio value="any" description="The parent moves when one child reaches the status.">Any child matches</Radio>
```

### Horizontal

Shows horizontal with RadioGroup. Use it for 2–5 mutually exclusive options that should all be visible (rule type, destination).

Usage fragment · Supply the application values shown below.

```tsx
<RadioGroup label="Size" orientation="horizontal">…</RadioGroup>
```

### Card options (RadioGroupItem)

Bare circles paired with your own `<label htmlFor>` — the Radix-era pattern.

Usage fragment · Supply the application values shown below.

```tsx
<RadioGroup value={dest} onValueChange={setDest}>
  <RadioGroupItem value="create" id="dest-create" />
  <label htmlFor="dest-create">Create new project</label>
</RadioGroup>
```

### Project visibility

Preselect the safest choice so people can move on without having to decide.

Usage fragment · Supply the application values shown below.

```tsx
<RadioGroup label="Who can see this project?" defaultValue="team">
  <RadioGroupItem value="team">Everyone on the team</RadioGroupItem>
  <RadioGroupItem value="invited">Only people I invite</RadioGroupItem>
</RadioGroup>
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-foreground` — Role: contrasting text on the brand action fill tier. Text on primary fills. (oklch(1 0 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--border-strong` — Emphasised separators: hovered cards, split views. (oklch(0.13 0.0044 75 / 26%) / dark oklch(1 0 75 / 24%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)

## Related

- [Select](https://kit.revido.co/components/select.md)
- [Checkbox](https://kit.revido.co/components/checkbox.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `label`, `description`, `children`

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
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "children": {
      "x-kit": "node",
      "description": "`Radio` elements (or `RadioGroupItem` + your own `<label htmlFor>`)."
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
      "description": "The selected value (controlled)."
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
      "description": "The initially selected value (uncontrolled)."
    },
    "orientation": {
      "type": "string",
      "enum": [
        "vertical",
        "horizontal"
      ],
      "description": "Column (default) or row. Arrow keys follow the orientation.",
      "default": "vertical"
    },
    "disabled": {
      "type": "boolean",
      "description": "Radix compatibility: prefer `isDisabled`."
    },
    "required": {
      "type": "boolean",
      "description": "Radix compatibility: prefer `isRequired`."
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
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
      "type": "string"
    }
  },
  {
    "name": "onValueChange",
    "payload": {
      "type": "string"
    }
  }
]
```

## Candidates

- `radio-group/basic` — Shows a basic RadioGroup configuration. Use it for 2–5 mutually exclusive options that should all be visible (rule type, destination).
- `radio-group/with-descriptions` — Shows with descriptions with RadioGroup. Use it for 2–5 mutually exclusive options that should all be visible (rule type, destination).
- `radio-group/horizontal` — Shows horizontal with RadioGroup. Use it for 2–5 mutually exclusive options that should all be visible (rule type, destination).
- `radio-group/project-visibility` — Preselect the safest choice so people can move on without having to decide.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `errorMessage` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onValueChange` — Event handler; use component events/actions with an app binding.

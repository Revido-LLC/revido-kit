# CheckboxGroup

> A labelled set of checkboxes whose selected `value`s are one string array.

- Status: **stable**
- Category: Forms
- Import: `import { CheckboxGroup } from "@revido-llc/kit";`
- Live docs: /design/components/checkbox-group

A labelled set of checkboxes whose selected `value`s are one string array.
Use for "pick any" questions (notification channels, visible columns).
For a single yes/no use one Checkbox; for "pick one" use RadioGroup.

## When to use

- Use CheckboxGroup in Checkbox.

## When not to use

- Use Checkbox for the full pattern.

## Keyboard

- Space — toggle
- Tab — move focus

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  | `Checkbox` elements, each with a `value`. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Lay the boxes out in a column (default) or a wrapping row. |
| `defaultValue` | `string[]` |  | The default value (uncontrolled). |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isInvalid` | `boolean` |  | Whether the input value is invalid. |
| `isReadOnly` | `boolean` |  | Whether the input can be selected but not changed by the user. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `name` | `string` |  | The name of the input element, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefname). |
| `onChange` | `((value: string[]) => void)` |  | Handler that is called when the value changes. |
| `render` | `DOMRenderFunction<"div", CheckboxGroupRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `validate` | `((value: string[]) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |
| `value` | `string[]` |  | The current value (controlled). |

## Examples

### Group

Shows CheckboxGroup in the Checkbox pattern. Use it when composing that part of Checkbox.

```tsx
<CheckboxGroup label="Notify me by" value={channels} onChange={setChannels}>
  <Checkbox value="email">Email</Checkbox>
  <Checkbox value="slack">Slack</Checkbox>
</CheckboxGroup>
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-foreground` — Role: contrasting text on the brand action fill tier. Text on primary fills. (oklch(1 0 75))
- `--border-strong` — Emphasised borders: hovered inputs, split views. (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 14%))
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `radius-sm`

## Related

- [Switch](/design/components/switch.md)
- [RadioGroup](/design/components/radio-group.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `children`, `label`, `description`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "children": {
      "x-kit": "node",
      "description": "`Checkbox` elements, each with a `value`."
    },
    "orientation": {
      "type": "string",
      "enum": [
        "vertical",
        "horizontal"
      ],
      "description": "Lay the boxes out in a column (default) or a wrapping row.",
      "default": "vertical"
    },
    "label": {
      "x-kit": "node",
      "description": "Visible label. Omit only when an `aria-label` names the field."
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
          "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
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
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "defaultValue": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `checkbox-group/group` — One labelled set; `value` is the array of checked values.
- `checkbox-group/literal-anatomy` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.

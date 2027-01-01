# CheckboxGroup

> A labelled set of checkboxes whose selected `value`s are one string array.

- Status: **stable**
- Category: Forms
- Import: `import { CheckboxGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/checkbox-group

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
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for screen readers too. |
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

One labelled set; `value` is the array of checked values.

Runnable example

```tsx
"use client";

import { useState } from "react";
import { Checkbox, CheckboxGroup } from "@revido/kit";

export default function NotificationChannels() {
  const [channels, setChannels] = useState(["email"]);
  return (
    <div className="flex flex-col gap-3">
      <CheckboxGroup label="Notify me by" value={channels} onChange={setChannels}
        description="You can change this later.">
        <Checkbox value="email">Email</Checkbox>
        <Checkbox value="slack">Slack</Checkbox>
        <Checkbox value="push">Push</Checkbox>
      </CheckboxGroup>
      <output className="text-body text-foreground-secondary">
        Selected channels: {channels.join(", ") || "none"}
      </output>
    </div>
  );
}
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-foreground` — Role: contrasting text on the brand action fill tier. Text on primary fills. (oklch(1 0 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--background-control` — Resting background of every input-like control (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)

## Related

- [Switch](https://kit.revido.co/components/switch.md)
- [RadioGroup](https://kit.revido.co/components/radio-group.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`, `label`, `description`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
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

- `checkbox-group/email-preferences` — Set defaultValue on the group to start with some of the boxes checked.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `errorMessage` — Function or render prop; needs app code.

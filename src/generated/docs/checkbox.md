# Checkbox

> 18px checkbox with a defined resting outline and an accent fill when selected. A dash shows a mixed selection.

- Status: **stable**
- Category: Forms
- Import: `import { Checkbox, CheckboxGroup, CheckboxIndicator, checkboxBoxClassName } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/checkbox

A checkbox: 18px box with a clear resting border and a light check.
Cobalt fill when checked (or a dash when indeterminate), soft focus halo.
Pass `children` for a clickable label.

Use for independent on/off choices in forms and multi-select in lists or
tables. Not for settings that apply immediately (use Switch) or for picking
one of several options (use RadioGroup or Select). Group related boxes in a
CheckboxGroup.

On touch screens a labelled box is 44px high to press, without growing. Put boxes under each other in a CheckboxGroup:
it gives each its own 44px there. A box without a label reaches 6px around itself, so that it leaves its neighbours alone.

Accepts the Radix props of the older wrapper (`checked`, `defaultChecked`,
`onCheckedChange`, `disabled`) so `components/ui/checkbox` can re-export it,
and exposes `data-state="checked|unchecked|indeterminate"` on the root.

## When to use

- Independent yes/no answers in a form that is submitted later.
- Selecting rows in a list or table (with indeterminate for “select all”).
- “Pick any” lists — wrap them in CheckboxGroup.

## When not to use

- Settings that apply immediately — use Switch.
- Choosing exactly one option — use RadioGroup or Select.

## Keyboard

- Space — toggle
- Tab — move focus

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` | `CheckedState` |  | Radix compatibility: `true`, `false` or `"indeterminate"` (controlled). Prefer `isSelected`/`isIndeterminate`. |
| `children` | `ReactNode` |  | Visible label rendered to the right of the box. |
| `className` | `string` |  | Classes for the root. Without `children` the root *is* the box, so box classes go here. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `defaultChecked` | `boolean` |  | Radix compatibility: prefer `defaultSelected`. |
| `defaultSelected` | `boolean` |  | Whether the box is checked initially (uncontrolled). |
| `description` | `ReactNode` |  | Help text under the label (only with `children`). |
| `disabled` | `boolean` |  | Radix compatibility: prefer `isDisabled`. |
| `isSelected` | `boolean` |  | Whether the box is checked (controlled). |
| `onChange` | `((isSelected: boolean) => void)` |  | Called with the new checked state. |
| `onCheckedChange` | `((checked: boolean) => void)` |  | Radix compatibility: prefer `onChange`. Receives a boolean (never `"indeterminate"`). |
| `required` | `boolean` |  | Radix compatibility: prefer `isRequired`. |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `inputRef` | `Ref<HTMLInputElement>` |  | A ref for the HTML input element. |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isIndeterminate` | `boolean` |  | Indeterminism is presentational only. The indeterminate visual representation remains regardless of user interaction. |
| `isInvalid` | `boolean` |  | Whether the input value is invalid. |
| `isReadOnly` | `boolean` |  | Whether the input can be selected but not changed by the user. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `name` | `string` |  | The name of the input element, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefname). |
| `onPress` | `((e: PressEvent) => void)` |  | Handler that is called when the press is released over the target. |
| `render` | `DOMRenderFunction<"div", CheckboxFieldRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `validate` | `((value: boolean) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |

## Examples

### States

Compares the available states of Checkbox. Use it for independent yes/no answers in a form that is submitted later.

Usage fragment · Supply the application values shown below.

```tsx
<Checkbox>Unchecked</Checkbox>
<Checkbox defaultSelected>Checked</Checkbox>
<Checkbox isIndeterminate>Indeterminate</Checkbox>
<Checkbox isDisabled>Disabled</Checkbox>
```

### With description

Shows with description with Checkbox. Use it for independent yes/no answers in a form that is submitted later.

Usage fragment · Supply the application values shown below.

```tsx
<Checkbox description="The client sees this item on the proposal.">Visible to client</Checkbox>
```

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

### Select all rows

Indeterminate when some, not all, rows are selected.

Usage fragment · Supply the application values shown below.

```tsx
<Checkbox isSelected={all} isIndeterminate={some && !all} onChange={selectAll}>All tasks</Checkbox>
```

### Email preferences

Set defaultValue on the group to start with some of the boxes checked.

Usage fragment · Supply the application values shown below.

```tsx
<CheckboxGroup label="Email me about" defaultValue={["invoices"]}>
  <Checkbox value="invoices">Paid invoices</Checkbox>
  <Checkbox value="comments">New comments</Checkbox>
  <Checkbox value="digest">Weekly project digest</Checkbox>
</CheckboxGroup>
```

### Check mark without a control

Draw only the tick in a row that already handles selection, so there is one control to focus.

Usage fragment · Supply the application values shown below.

```tsx
<CheckboxIndicator isSelected isIndeterminate={false} />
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

- Slots: `description`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "description": {
      "x-kit": "node",
      "description": "Help text under the label (only with `children`)."
    },
    "className": {
      "type": "string",
      "description": "Classes for the root. Without `children` the root *is* the box, so box classes go here. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "children": {
      "x-kit": "node",
      "description": "Visible label rendered to the right of the box."
    },
    "isSelected": {
      "type": "boolean",
      "description": "Whether the box is checked (controlled)."
    },
    "defaultSelected": {
      "type": "boolean",
      "description": "Whether the box is checked initially (uncontrolled)."
    },
    "checked": {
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
          "type": "string",
          "const": "indeterminate"
        }
      ],
      "description": "Radix compatibility: `true`, `false` or `\"indeterminate\"` (controlled). Prefer `isSelected`/`isIndeterminate`."
    },
    "defaultChecked": {
      "type": "boolean",
      "description": "Radix compatibility: prefer `defaultSelected`."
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
    },
    "isIndeterminate": {
      "type": "boolean"
    },
    "value": {
      "type": "string"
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
      "type": "boolean"
    }
  },
  {
    "name": "onCheckedChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `checkbox/states#unchecked` — Compares the available states of Checkbox. Use it for independent yes/no answers in a form that is submitted later.
- `checkbox/states#checked` — Compares the available states of Checkbox. Use it for independent yes/no answers in a form that is submitted later.
- `checkbox/states#indeterminate` — Compares the available states of Checkbox. Use it for independent yes/no answers in a form that is submitted later.
- `checkbox/states#disabled` — Compares the available states of Checkbox. Use it for independent yes/no answers in a form that is submitted later.
- `checkbox/with-description` — Shows with description with Checkbox. Use it for independent yes/no answers in a form that is submitted later.
- `checkbox/email-preferences` — Set defaultValue on the group to start with some of the boxes checked.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onCheckedChange` — Event handler; use component events/actions with an app binding.

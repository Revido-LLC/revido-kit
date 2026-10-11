# Checkbox

> 16px box with a 4px radius; cobalt fill with a check, a dash when indeterminate. CheckboxGroup collects values.

- Status: **stable**
- Category: Forms
- Import: `import { Checkbox, CheckboxGroup, CheckboxIndicator, checkboxBoxClassName } from "@revido-llc/kit";`
- Live docs: /design/components/checkbox

A checkbox: 16px box, 4px radius, cobalt fill with a check (or a dash when
indeterminate), soft focus halo. Pass `children` for a clickable label.

Use for independent on/off choices in forms and multi-select in lists or
tables. Not for settings that apply immediately (use Switch) or for picking
one of several options (use RadioGroup or Select). Group related boxes in a
CheckboxGroup.

Accepts the Radix props the ERP used (`checked`, `defaultChecked`,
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
| `className` | `string` |  | Classes for the root. Without `children` the root *is* the box, so box classes go here. |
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
| `validate` | `((value: boolean) => true \| ValidationError)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |

## Examples

### States

```tsx
<Checkbox>Unchecked</Checkbox>
<Checkbox defaultSelected>Checked</Checkbox>
<Checkbox isIndeterminate>Indeterminate</Checkbox>
<Checkbox isDisabled>Disabled</Checkbox>
```

### With description

```tsx
<Checkbox description="The client sees this item on the proposal.">Visible to client</Checkbox>
```

### Group

One labelled set; `value` is the array of checked values.

```tsx
<CheckboxGroup label="Notify me by" value={channels} onChange={setChannels}>
  <Checkbox value="email">Email</Checkbox>
  <Checkbox value="slack">Slack</Checkbox>
</CheckboxGroup>
```

### Select all rows

Indeterminate when some, not all, rows are selected.

```tsx
<Checkbox isSelected={all} isIndeterminate={some && !all} onChange={selectAll}>All tasks</Checkbox>
```

## Tokens

- `--primary` — Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-foreground` — Text on primary fills. (oklch(1 0 75))
- `--input` — Form control border. (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 12%))
- `--border-strong` — Emphasised borders: hovered inputs, split views. (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 14%))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `radius-sm`

## Related

- [Switch](/design/components/switch.md)
- [RadioGroup](/design/components/radio-group.md)

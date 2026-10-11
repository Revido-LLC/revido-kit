# Select

> Pick one option from a popover list: 32px trigger, 28px rows with a check, optional status dot/icon, descriptions and sections.

- Status: **stable**
- Category: Forms
- Import: `import { Select, SelectItem, SelectSection } from "@revido-llc/kit";`
- Live docs: /design/components/select

Pick one option from a list in a popover. Trigger is 32px (28 compact),
6px radius, raised surface; options are 28px rows with a check mark,
optional status dot/icon and description, and can be grouped in sections.
Typeahead, arrow keys, Home/End, Escape.

Use when there are more than ~5 options or space is tight. Not for 2–5
always-visible choices (RadioGroup / segmented Tabs), not for long or
searchable lists (ComboBox), and not for actions (Menu).

## When to use

- More than ~5 options, or when space is tight (status, owner, category).

## When not to use

- 2–5 options that should all be visible — use RadioGroup or segmented Tabs.
- Long or searchable lists — use ComboBox.
- Actions — use Menu.

## Keyboard

- Enter / Space / ↓ — open
- ↑ / ↓ — move
- Type — jump to option
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  | Hand-written `SelectItem` / `SelectSection` children (when not using `items`). |
| `className` | `string` |  | Classes for the root (label + trigger + help). |
| `defaultSelectedKey` | `Key` |  | **Deprecated:** yes. The initially selected option id (uncontrolled). |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `items` | `SelectItems` |  | Options and/or sections. Omit to pass `SelectItem` children instead. |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `onSelectionChange` | `((key: Key) => void)` |  | **Deprecated:** yes. Called with the newly selected id. |
| `placeholder` | `string` | `"Select…"` | Text shown while nothing is selected. |
| `selectedKey` | `Key` |  | **Deprecated:** yes. The selected option id (controlled). `null` = nothing selected. |
| `size` | `FieldSize` | `"md"` | `md` 32px (default) or `compact` 28px for tables, filters and toolbars. |
| `triggerClassName` | `string` |  | Classes for the trigger button. |
| `autoComplete` | `string` |  | Describes the type of autocomplete functionality the input should provide if any. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefautocomplete). |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `disabledKeys` | `Iterable<Key>` |  | The item keys that are disabled. These items cannot be selected, focused, or otherwise interacted with. |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isInvalid` | `boolean` |  | Whether the input value is invalid. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `name` | `string` |  | The name of the input, used when submitting an HTML form. |
| `render` | `DOMRenderFunction<"div", SelectRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `validate` | `((value: Key) => true \| ValidationError)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |

## Examples

### Status with dots and sections

```tsx
<Select label="Status" items={statuses} selectedKey={status} onSelectionChange={setStatus} />
// items: [{ id: "open", title: "Open", items: [{ id: "doing", label: "In progress", dot: "var(--warning)" }] }]
```

### Icons and descriptions

```tsx
<Select label="Visibility" items={[{ id: "me", label: "Only me", icon: <User />, description: "Private draft" }]} />
```

### Compact, placeholder and error

```tsx
<Select aria-label="Priority" size="compact" placeholder="Priority">
  <SelectItem id="high">High</SelectItem>
  <SelectItem id="low">Low</SelectItem>
</Select>
```

### Hand-written sections

```tsx
<Select label="Assignee">
  <SelectSection title="Design"><SelectItem id="rodrigo">Rodrigo</SelectItem></SelectSection>
</Select>
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Form control border. (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 12%))
- `--popover` — Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `--primary-text` — Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [ComboBox](/design/components/combo-box.md)
- [RadioGroup](/design/components/radio-group.md)
- [Menu](/design/components/menu.md)

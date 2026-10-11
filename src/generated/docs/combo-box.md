# ComboBox

> Text input with a filtered option list, same rows as Select, an empty state and an async mode.

- Status: **stable**
- Category: Forms
- Import: `import { ComboBox } from "@revido-llc/kit";`
- Live docs: /design/components/combo-box

A text input with a filtered option list: type to narrow, arrows to move,
Enter to pick. Same option rows as Select (check, dot/icon, description,
sections) plus an empty state, and an async mode (`filter="none"` +
`onInputChange` + `isLoading`) for server-side search.

Use to pick one record from a long or searchable list (clients, people,
projects). For short fixed lists use Select; for free text use TextField.

## When to use

- Picking one record from a long or searchable list (clients, people, projects).

## When not to use

- Short fixed lists — use Select.
- Free text — use TextField.
- Filtering a table — use SearchField.

## Keyboard

- Type — filter
- ↓ / ↑ — move
- Enter — select
- Escape — close / revert

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `SelectItems` |  | Options and/or sections (same shape as Select). |
| `className` | `string` |  | Classes for the root (label + input + help). |
| `controlClassName` | `string` |  | Classes for the bordered control. |
| `defaultSelectedKey` | `Key` |  | **Deprecated:** yes. The initially selected option id (uncontrolled). |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `emptyState` | `ReactNode` | `"No results"` | Shown in the popover when nothing matches. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `filter` | `"contains" \| "startsWith" \| "none"` | `"contains"` | `"contains"` (default) / `"startsWith"` filter `items` as the user types. `"none"` shows `items` as given — filter them yourself (e.g. server-side from `onInputChange`) for async search. |
| `isLoading` | `boolean` | `false` | Shows a spinner in the input while async results load. |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `onSelectionChange` | `((key: Key) => void)` |  | **Deprecated:** yes. Called with the newly selected id (`null` when cleared). |
| `placeholder` | `string` |  |  |
| `selectedKey` | `Key` |  | **Deprecated:** yes. The selected option id (controlled). |
| `size` | `FieldSize` | `"md"` | `md` 32px (default) or `compact` 28px. |
| `allowsEmptyCollection` | `boolean` |  | Whether the combo box allows the menu to be open when the collection is empty. |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `disabledKeys` | `Iterable<Key>` |  | The item keys that are disabled. These items cannot be selected, focused, or otherwise interacted with. |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isInvalid` | `boolean` |  | Whether the input value is invalid. |
| `isReadOnly` | `boolean` |  | Whether the input can be selected but not changed by the user. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `name` | `string` |  | The name of the input element, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefname). |
| `render` | `DOMRenderFunction<"div", ComboBoxRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `shouldFocusWrap` | `boolean` |  | Whether keyboard navigation is circular. |
| `validate` | `((value: ComboBoxValidationValue<"single">) => true \| ValidationError)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |

## Examples

### Filtering

```tsx
<ComboBox label="Client" items={clients} selectedKey={clientId} onSelectionChange={setClientId} />
```

### Async search

`filter="none"` + `onInputChange`: you fetch and pass the matching `items`; set `isLoading` while waiting.

```tsx
<ComboBox label="Client" filter="none" items={results} inputValue={query}
  onInputChange={setQuery} isLoading={isFetching} emptyState="No clients match" />
```

### Error

```tsx
<ComboBox label="Owner" items={people} isRequired errorMessage="Pick an owner." />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Form control border. (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 12%))
- `--popover` — Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control` — Default control height. (2rem)

## Related

- [Select](/design/components/select.md)
- [SearchField](/design/components/search-field.md)

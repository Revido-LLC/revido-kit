# SearchField

> Search input with a leading magnifier and a clear button; Escape clears, Enter submits.

- Status: **stable**
- Category: Forms
- Import: `import { SearchField } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/search-field

A search input: leading magnifier, clear (×) button once there is text,
Escape clears, Enter fires `onSubmit`. 32px tall, 6px radius.

Use to filter a list or table in place, or to search a module. Not for
picking one record from a known set (use ComboBox) and not for the global
⌘K palette (use the command menu).

## When to use

- Filtering a list or table in place.
- Searching within a module.

## When not to use

- Picking one record from a set — use ComboBox.
- Global search — use the ⌘K command menu.

## Keyboard

- Escape — clear
- Enter — submit

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `autoCapitalize` | `"off" \| "none" \| "on" \| "sentences" \| "words" \| "characters"` |  | Which letters a phone's keyboard makes capitals by itself. |
| `className` | `string` |  | Classes for the root (label + control + help). Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `controlClassName` | `string` |  | Classes for the bordered control. |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for screen readers too. |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `placeholder` | `string` |  | Hint shown while the field is empty. |
| `shape` | `ControlShape` | `"control"` | Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. |
| `size` | `ControlSize` | `"md"` | `md` 32px (default) or `compact` 28px for toolbars. |
| `variant` | `ControlVariant` | `"default"` | Visual treatment for the search field; choose the variant that matches its context and emphasis. |
| `autoComplete` | `string` |  | Describes the type of autocomplete functionality the input should provide if any. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefautocomplete). |
| `autoCorrect` | `string` |  | An attribute that takes as its value a space-separated string that describes what, if any, type of autocomplete functionality the input should provide. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#autocomplete). |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `defaultValue` | `string` |  | The default value (uncontrolled). |
| `enterKeyHint` | `"enter" \| "done" \| "go" \| "next" \| "previous" \| "search" \| "send"` |  | An enumerated attribute that defines what action label or icon to preset for the enter key on virtual keyboards. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/enterkeyhint). |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `inputMode` | `"none" \| "text" \| "tel" \| "url" \| "email" \| "numeric" \| "decimal" \| "search"` |  | Hints at the type of data that might be entered by the user while editing the element or its contents. See [MDN](https://html.spec.whatwg.org/multipage/interaction.html#input-modalities:-the-inputmode-attribute). |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isInvalid` | `boolean` |  | Whether the input value is invalid. |
| `isReadOnly` | `boolean` |  | Whether the input can be selected but not changed by the user. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `maxLength` | `number` |  | The maximum number of characters supported by the input. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefmaxlength). |
| `minLength` | `number` |  | The minimum number of characters required by the input. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefminlength). |
| `name` | `string` |  | The name of the input element, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefname). |
| `onChange` | `((value: string) => void)` |  | Handler that is called when the value changes. |
| `pattern` | `string` |  | Regex pattern that the value of the input must match to be valid. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefpattern). |
| `render` | `DOMRenderFunction<"div", SearchFieldRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `spellCheck` | `string` |  | An enumerated attribute that defines whether the element may be checked for spelling errors. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/spellcheck). |
| `type` | `"text" \| "search" \| "url" \| "tel" \| "email" \| "password" \| (string & {})` | `'search'` | The type of input to render. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdeftype). |
| `validate` | `((value: string) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |
| `value` | `string` |  | The current value (controlled). |

## Examples

### Toolbar filter

Shows toolbar filter with SearchField. Use it for filtering a list or table in place.

Usage fragment · Supply the application values shown below.

```tsx
<SearchField aria-label="Search tasks" placeholder="Search tasks" value={query} onChange={setQuery} />
```

### Sizes

Shows sizes with SearchField. Use it for filtering a list or table in place.

Usage fragment · Supply the application values shown below.

```tsx
<SearchField aria-label="Search" size="compact" />
```

### Toolbar with matching corners

Set shape="button" on fields that sit beside SegmentedControl, FilterButton and Buttons, so every control in the toolbar shares the theme's button radius and one height (fields and FilterButton at md, SegmentedControl sm; both 32px). Forms keep the default control radius.

Usage fragment · Supply the application values shown below.

```tsx
<div role="toolbar" aria-label="Orders toolbar" className="flex items-center gap-2">
  <Select shape="button" aria-label="Order scope" items={scopes} defaultSelectedKey="open" />
  <SegmentedControl aria-label="Owner" value={tab} onChange={setTab} options={tabs} />
  <SearchField shape="button" aria-label="Search orders" />
  <FilterButton size="md" fields={fields} value={filters} onChange={setFilters} />
</div>
```

### With label

Shows with label with SearchField. Use it for filtering a list or table in place.

Usage fragment · Supply the application values shown below.

```tsx
<SearchField label="Find a client" description="Name, email or KvK number." />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--size-control` — Default control height. (2rem)

## Related

- [ComboBox](https://kit.revido.co/components/combo-box.md)
- [Input](https://kit.revido.co/components/input.md)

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
      "description": "Classes for the root (label + control + help). Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "controlClassName": {
      "type": "string",
      "description": "Classes for the bordered control."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "`md` 32px (default) or `compact` 28px for toolbars.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the search field; choose the variant that matches its context and emphasis.",
      "default": "default"
    },
    "shape": {
      "type": "string",
      "enum": [
        "control",
        "button",
        "pill"
      ],
      "description": "Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round.",
      "default": "control"
    },
    "placeholder": {
      "type": "string",
      "description": "Hint shown while the field is empty."
    },
    "autoCapitalize": {
      "type": "string",
      "enum": [
        "off",
        "none",
        "on",
        "sentences",
        "words",
        "characters"
      ],
      "description": "Which letters a phone's keyboard makes capitals by itself."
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
      "type": "string"
    },
    "defaultValue": {
      "type": "string"
    },
    "type": {
      "type": "string",
      "default": "search"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `search-field/toolbar-filter` — Shows toolbar filter with SearchField. Use it for filtering a list or table in place.
- `search-field/sizes` — Shows sizes with SearchField. Use it for filtering a list or table in place.
- `search-field/with-label` — Shows with label with SearchField. Use it for filtering a list or table in place.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `errorMessage` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.

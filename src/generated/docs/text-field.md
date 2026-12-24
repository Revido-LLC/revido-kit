# TextField

> A complete text field: Label + Input (or TextArea) + description +
FieldError, wired for accessibility and validation by React Aria.

- Status: **stable**
- Category: Forms
- Import: `import { TextField } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/text-field

A complete text field: Label + Input (or TextArea) + description +
FieldError, wired for accessibility and validation by React Aria.

Use it for new forms. Use the bare Input only when an existing form library
owns the label and error rendering.

## When to use

- Use TextField in Input.

## When not to use

- Use Input for the full pattern.

## Keyboard

- Tab — move focus

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `copyable` | `boolean` | `false` | Appends a localized copy button inside the end edge of a single-line field. Copies `${prefix ?? ""}${value}${suffix ?? ""}` from the live input; disabled when empty or disabled. |
| `description` | `ReactNode` |  | Helper text under the field (linked via aria-describedby). |
| `endAdornment` | `ReactNode` |  | Quiet unit inside the end edge of the field, such as a currency code (`EUR`) or `%`. Single-line only. |
| `errorMessage` | `ReactNode \| ((validation: ValidationResult) => ReactNode)` |  | Shown when the field is invalid; defaults to the browser/validator message. |
| `inputClassName` | `string` |  | Classes for the input/textarea element (className styles the wrapper). |
| `label` | `ReactNode` |  | Visible label. Without one, pass `aria-label`. |
| `labelAction` | `ReactNode` |  | Optional inline action rendered at the end of the label row (e.g. a `<Link size="label">` for "Forgot password?"). |
| `multiline` | `boolean` | `false` | Render a multi-line TextArea instead of an input. |
| `placeholder` | `string` |  | Hint shown before a value is entered; use it to suggest the expected text field input. |
| `prefix` | `string` |  | Flush leading segment separated by a divider inside the field frame, such as `"https://"`. Single-line only; JSON-composable. |
| `shape` | `ControlShape` | `"control"` | Corner radius of the frame, same names as Button `shape`. `control` (default, 6px) suits forms; `pill` (single-line only; multiline stays `control`) matches SegmentedControl, FilterButton and Button in a toolbar. |
| `size` | `ControlSize` | `"md"` | Control size for the text field; choose a compact size in dense layouts or a larger size for touch targets. |
| `startAdornment` | `ReactNode` |  | Quiet unit inside the start edge of the field, such as a currency symbol (`€`) or an icon. Single-line only. |
| `suffix` | `string` |  | Flush trailing segment separated by a divider inside the field frame, such as `".revido.co"`. Single-line only; JSON-composable. |
| `variant` | `ControlVariant` | `"default"` | Visual treatment for the text field; choose the variant that matches its context and emphasis. |
| `autoComplete` | `string` |  | Describes the type of autocomplete functionality the input should provide if any. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefautocomplete). |
| `autoCorrect` | `string` |  | An attribute that takes as its value a space-separated string that describes what, if any, type of autocomplete functionality the input should provide. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#autocomplete). |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `className` | `ClassNameOrFunction<TextFieldRenderProps>` | `'react-aria-TextField'` | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `defaultValue` | `string` |  | The default value (uncontrolled). |
| `enterKeyHint` | `"enter" \| "done" \| "go" \| "next" \| "previous" \| "search" \| "send"` |  | An enumerated attribute that defines what action label or icon to preset for the enter key on virtual keyboards. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/enterkeyhint). |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `inputMode` | `"none" \| "text" \| "tel" \| "url" \| "email" \| "numeric" \| "decimal" \| "search"` |  | Hints at the type of data that might be entered by the user while editing the element or its contents. See [MDN](https://html.spec.whatwg.org/multipage/interaction.html#input-modalities:-the-inputmode-attribute). |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isInvalid` | `boolean` |  | Whether the value is invalid. |
| `isReadOnly` | `boolean` |  | Whether the input can be selected but not changed by the user. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `maxLength` | `number` |  | The maximum number of characters supported by the input. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefmaxlength). |
| `minLength` | `number` |  | The minimum number of characters required by the input. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefminlength). |
| `name` | `string` |  | The name of the input element, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefname). |
| `onChange` | `((value: string) => void)` |  | Handler that is called when the value changes. |
| `pattern` | `string` |  | Regex pattern that the value of the input must match to be valid. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefpattern). |
| `render` | `DOMRenderFunction<"div", TextFieldRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `spellCheck` | `string` |  | An enumerated attribute that defines whether the element may be checked for spelling errors. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/spellcheck). |
| `type` | `"text" \| "search" \| "url" \| "tel" \| "email" \| "password" \| (string & {})` | `'text'` | The type of input to render. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdeftype). |
| `validate` | `((value: string) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |
| `value` | `string` |  | The current value (controlled). |

See [Input](https://kit.revido.co/components/input.md) for the complete composition.

## Examples

### Settings section

Shows TextField in the Input pattern. Use it when composing that part of Input.

Usage fragment · Supply the application values shown below.

```tsx
<Card>
  <CardHeader>
    <CardTitle>Defaults</CardTitle>
    <CardDescription>Applied to new projects.</CardDescription>
  </CardHeader>
  <CardContent className="flex flex-col gap-4">
    <TextField label="Default hourly rate (€)" defaultValue="95" />
    <TextField label="Proposal validity (days)" defaultValue="30" />
  </CardContent>
  <CardFooter>
    <Button variant="ghost">Cancel</Button>
    <Button>Save changes</Button>
  </CardFooter>
</Card>
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--border-strong` — Emphasised separators: hovered cards, split views. (oklch(0.13 0.0044 75 / 26%) / dark oklch(1 0 75 / 24%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--foreground-quaternary` — Disabled text and decorative icons only. Fails AA on purpose: never use it for text someone must read. (oklch(0.6 0.0077 75) / dark oklch(0.5 0.008 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control` — Default control height. (2rem)

## Related

- [Label](https://kit.revido.co/components/label.md)
- [Textarea](https://kit.revido.co/components/textarea.md)
- [NumberField](https://kit.revido.co/components/number-field.md)
- [SearchField](https://kit.revido.co/components/search-field.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `label`, `labelAction`, `description`, `errorMessage`, `startAdornment`, `endAdornment`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "x-kit": "node",
      "description": "Visible label. Without one, pass `aria-label`."
    },
    "labelAction": {
      "x-kit": "node",
      "description": "Optional inline action rendered at the end of the label row (e.g. a `<Link size=\"label\">` for \"Forgot password?\")."
    },
    "description": {
      "x-kit": "node",
      "description": "Helper text under the field (linked via aria-describedby)."
    },
    "errorMessage": {
      "anyOf": [
        {
          "x-kit": "node"
        },
        {
          "$ref": "#/definitions/shared1"
        }
      ],
      "description": "Shown when the field is invalid; defaults to the browser/validator message."
    },
    "placeholder": {
      "type": "string",
      "description": "Hint shown before a value is entered; use it to suggest the expected text field input."
    },
    "multiline": {
      "type": "boolean",
      "description": "Render a multi-line TextArea instead of an input.",
      "default": false
    },
    "inputClassName": {
      "type": "string",
      "description": "Classes for the input/textarea element (className styles the wrapper)."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "Control size for the text field; choose a compact size in dense layouts or a larger size for touch targets.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the text field; choose the variant that matches its context and emphasis.",
      "default": "default"
    },
    "shape": {
      "type": "string",
      "enum": [
        "control",
        "pill"
      ],
      "description": "Corner radius of the frame, same names as Button `shape`. `control` (default, 6px) suits forms; `pill` (single-line only; multiline stays `control`) matches SegmentedControl, FilterButton and Button in a toolbar.",
      "default": "control"
    },
    "startAdornment": {
      "x-kit": "node",
      "description": "Quiet unit inside the start edge of the field, such as a currency symbol (`€`) or an icon. Single-line only."
    },
    "endAdornment": {
      "x-kit": "node",
      "description": "Quiet unit inside the end edge of the field, such as a currency code (`EUR`) or `%`. Single-line only."
    },
    "prefix": {
      "type": "string",
      "description": "Flush leading segment separated by a divider inside the field frame, such as `\"https://\"`. Single-line only; JSON-composable."
    },
    "suffix": {
      "type": "string",
      "description": "Flush trailing segment separated by a divider inside the field frame, such as `\".revido.co\"`. Single-line only; JSON-composable."
    },
    "copyable": {
      "type": "boolean",
      "description": "Appends a localized copy button inside the end edge of a single-line field. Copies `${prefix ?? \"\"}${value}${suffix ?? \"\"}` from the live input; disabled when empty or disabled.",
      "default": false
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
    "type": {
      "type": "string",
      "default": "text"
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
    "className": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "$ref": "#/definitions/shared1"
        }
      ],
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape.",
      "default": "react-aria-TextField"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "definitions": {
    "shared1": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
    }
  }
}
```

## Candidates

- `text-field/text-field#project-name` — Label, description and validation in one component — the default for new forms.
- `text-field/text-field#email` — Label, description and validation in one component — the default for new forms.
- `text-field/units-inside-the-field` — `startAdornment` / `endAdornment` keep a currency symbol or code, a unit or an icon inside the field frame, so the value reads as one amount. Pressing the unit focuses the input; right-align numbers with `inputClassName="text-end"`. Single-line only. For parsed money use NumberField.
- `text-field/joined-addons-and-copy#workspace-url` — Flush `prefix` and `suffix` segments plus a built-in `copyable` button remain JSON-composable for URLs, webhooks and tokens.
- `text-field/joined-addons-and-copy#webhook-url` — Flush `prefix` and `suffix` segments plus a built-in `copyable` button remain JSON-composable for URLs, webhooks and tokens.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `className` — Function/render prop requires application code; it is not a literal or binding.

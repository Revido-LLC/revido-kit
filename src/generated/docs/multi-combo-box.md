# MultiComboBox

> Searchable multiple selection with removable chips, async loading and record creation.

- Status: **beta**
- Category: Forms
- Import: `import { MultiComboBox } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/multi-combo-box

Search and select several records, displayed as removable, keyboard-navigable chips.
Use for tags, people or linked records, including async searches. Use ComboBox for
a single record and CheckboxGroup for a short, permanently visible set of choices.

Localize Kit-owned accessible names, actions and announcements with
`KitProvider messages` (or nested `KitProvider messages`). Existing
label/empty-state props still take precedence. The complete catalog is in
`@revido/kit/docs/localization.md`.

## When to use

- Pick several tags, people or linked records from a searchable collection.

## When not to use

- One selection — use ComboBox.
- A few visible options — use CheckboxGroup.

## Keyboard

- Type to search; arrows move options; Enter toggles a selection.
- Backspace with an empty input removes the last chip.
- Focus a chip and press Delete to remove it; Escape closes the list.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `createLabel` | `string` |  | Text for the create control in the multi combo box; customize it for the surrounding action. |
| `defaultSelectedKeys` | `string[]` | `[]` | Initial uncontrolled selected Keys for the multi combo box; use it when the application does not control subsequent changes. |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `emptyState` | `string` |  | Content shown by multi combo box when there are no results; provide it to explain the next step. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `inputValue` | `string` |  | Controlled input Value for the multi combo box; provide it when the application owns this state. |
| `isLoading` | `boolean` | `false` | Show the multi combo box loading state; set it while data is being fetched. |
| `items` | `MultiComboBoxOption[]` | `[]` | Include selected options here to preserve their labels across remote searches. |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `loadError` | `string` |  | External async error; pair with onRetry when the application owns fetching. |
| `loadOptions` | `((query: string, signal: AbortSignal) => Promise<MultiComboBoxOption[]>)` |  | Server search. Stale requests are aborted and ignored, including after unmount. |
| `onCreate` | `((query: string) => void)` |  | Footer action. The application creates the record and updates the selection. |
| `onInputChange` | `((query: string) => void)` |  | Receive input changes from the multi combo box; use it to synchronize controlled state. |
| `onRetry` | `(() => void)` |  | Handle retry from the multi combo box; provide it when the application needs to respond to that interaction. |
| `onSelectionChange` | `((keys: string[]) => void)` |  | Receive selection changes from the multi combo box; use it to synchronize controlled state. |
| `placeholder` | `string` |  | Hint shown before a value is entered; use it to suggest the expected multi combo box input. |
| `selectedKeys` | `string[]` |  | Controlled selected Keys for the multi combo box; provide it when the application owns this state. |
| `shape` | `ControlShape` | `"control"` | Corner radius of the frame, same names as Button `shape`. `control` (default, 6px) suits forms; `pill` suits a single row (a wrapped selection gets a very round frame); it matches SegmentedControl, FilterButton and Button in a toolbar. |
| `size` | `ControlSize` | `"md"` | Control size for the multi combo box; choose a compact size in dense layouts or a larger size for touch targets. |
| `variant` | `ControlVariant` | `"default"` | Visual treatment for the multi combo box; choose the variant that matches its context and emphasis. |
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
| `validate` | `((value: ComboBoxValidationValue<"multiple">) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |

## Examples

### Tones and selections

Shows tones and selections with MultiComboBox. Use it to pick several tags, people or linked records from a searchable collection.

Usage fragment · Supply the application values shown below.

```tsx
<MultiComboBox label="Disciplines" items={[{ id: "design", label: "Design", tone: "primary" }, { id: "engineering", label: "Engineering", tone: "success" }]} defaultSelectedKeys={["design"]} />
```

### Loading and retry

Shows loading and retry with MultiComboBox. Use it to pick several tags, people or linked records from a searchable collection.

Usage fragment · Supply the application values shown below.

```tsx
<MultiComboBox label="People" items={people} isLoading={pending} loadError={error} onRetry={reload} />
```

### Linked records

Shows linked records with MultiComboBox. Use it to pick several tags, people or linked records from a searchable collection.

Usage fragment · Supply the application values shown below.

```tsx
<MultiComboBox label="Project teams" items={selectedTeams} selectedKeys={teamIds} onSelectionChange={setTeamIds} loadOptions={searchTeams} onCreate={openTeamDrawer} />
```

## Tokens

- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))

## Related

- [ComboBox](https://kit.revido.co/components/combo-box.md)
- [CheckboxGroup](https://kit.revido.co/components/checkbox-group.md)
- [DataGrid](https://kit.revido.co/components/data-grid.md)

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
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "label": {
            "type": "string"
          },
          "tone": {
            "type": "string",
            "enum": [
              "category-1",
              "category-2",
              "category-3",
              "category-4",
              "danger",
              "info",
              "neutral",
              "primary",
              "success",
              "warning"
            ]
          },
          "description": {
            "type": "string"
          },
          "keywords": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "isDisabled": {
            "type": "boolean"
          },
          "disabledReason": {
            "type": "string"
          }
        },
        "required": [
          "id",
          "label"
        ],
        "additionalProperties": false
      },
      "description": "Include selected options here to preserve their labels across remote searches.",
      "default": []
    },
    "selectedKeys": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Controlled selected Keys for the multi combo box; provide it when the application owns this state."
    },
    "defaultSelectedKeys": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Initial uncontrolled selected Keys for the multi combo box; use it when the application does not control subsequent changes.",
      "default": []
    },
    "inputValue": {
      "type": "string",
      "description": "Controlled input Value for the multi combo box; provide it when the application owns this state."
    },
    "loadOptions": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Server search. Stale requests are aborted and ignored, including after unmount."
    },
    "isLoading": {
      "type": "boolean",
      "description": "Show the multi combo box loading state; set it while data is being fetched.",
      "default": false
    },
    "loadError": {
      "type": "string",
      "description": "External async error; pair with onRetry when the application owns fetching."
    },
    "createLabel": {
      "type": "string",
      "description": "Text for the create control in the multi combo box; customize it for the surrounding action."
    },
    "placeholder": {
      "type": "string",
      "description": "Hint shown before a value is entered; use it to suggest the expected multi combo box input."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "Control size for the multi combo box; choose a compact size in dense layouts or a larger size for touch targets.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the multi combo box; choose the variant that matches its context and emphasis.",
      "default": "default"
    },
    "shape": {
      "type": "string",
      "enum": [
        "control",
        "pill"
      ],
      "description": "Corner radius of the frame, same names as Button `shape`. `control` (default, 6px) suits forms; `pill` suits a single row (a wrapped selection gets a very round frame); it matches SegmentedControl, FilterButton and Button in a toolbar.",
      "default": "control"
    },
    "emptyState": {
      "type": "string",
      "description": "Content shown by multi combo box when there are no results; provide it to explain the next step."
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
    "selectedKey": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ]
    },
    "defaultSelectedKey": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ]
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
    "name": "onSelectionChange",
    "payload": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  },
  {
    "name": "onInputChange",
    "payload": {
      "type": "string"
    }
  },
  {
    "name": "onRetry",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onCreate",
    "payload": {
      "type": "string"
    }
  },
  {
    "name": "onOpenChange",
    "payload": {
      "type": "object",
      "properties": {
        "isOpen": {
          "type": "boolean"
        },
        "menuTrigger": {
          "type": "string",
          "enum": [
            "focus",
            "input",
            "manual"
          ]
        }
      },
      "required": [
        "isOpen",
        "menuTrigger"
      ],
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `multi-combo-box/tones-and-selections` — Shows tones and selections with MultiComboBox. Use it to pick several tags, people or linked records from a searchable collection.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onInputChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `loadOptions` — Function/render prop requires application code; it is not a literal or binding.
- `onRetry` — Event handlers are not settable props; use component events/actions with an app binding.
- `onCreate` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

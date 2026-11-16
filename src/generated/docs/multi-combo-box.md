# MultiComboBox

> Searchable multiple selection with removable chips, async loading and record creation.

- Status: **beta**
- Category: Forms
- Import: `import { MultiComboBox } from "@revido-llc/kit";`
- Live docs: /design/components/multi-combo-box

Search and select several records, displayed as removable, keyboard-navigable chips.
Use for tags, people or linked records, including async searches. Use ComboBox for
a single record and CheckboxGroup for a short, permanently visible set of choices.

Localize Kit-owned accessible names, actions and announcements with
`KitProvider messages` (or nested `KitProvider messages`). Existing
label/empty-state props still take precedence. The complete catalog is in
`@revido-llc/kit/docs/localization.md`.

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
| `createLabel` | `string` |  |  |
| `defaultSelectedKeys` | `string[]` | `[]` |  |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `emptyState` | `string` |  |  |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `inputValue` | `string` |  |  |
| `isLoading` | `boolean` | `false` |  |
| `items` | `MultiComboBoxOption[]` | `[]` | Include selected options here to preserve their labels across remote searches. |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `loadError` | `string` |  | External async error; pair with onRetry when the application owns fetching. |
| `loadOptions` | `((query: string, signal: AbortSignal) => Promise<MultiComboBoxOption[]>)` |  | Server search. Stale requests are aborted and ignored, including after unmount. |
| `onCreate` | `((query: string) => void)` |  | Footer action. The application creates the record and updates the selection. |
| `onInputChange` | `((query: string) => void)` |  |  |
| `onRetry` | `(() => void)` |  |  |
| `onSelectionChange` | `((keys: string[]) => void)` |  |  |
| `placeholder` | `string` |  |  |
| `selectedKeys` | `string[]` |  |  |
| `size` | `ControlSize` | `"md"` |  |
| `variant` | `ControlVariant` | `"default"` |  |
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

```tsx
<MultiComboBox label="Disciplines" items={[{ id: "design", label: "Design", tone: "primary" }, { id: "engineering", label: "Engineering", tone: "success" }]} defaultSelectedKeys={["design"]} />
```

### Loading and retry

```tsx
<MultiComboBox label="People" items={people} isLoading={pending} loadError={error} onRetry={reload} />
```

### Linked records

```tsx
<MultiComboBox label="Project teams" items={selectedTeams} selectedKeys={teamIds} onSelectionChange={setTeamIds} loadOptions={searchTeams} onCreate={openTeamDrawer} />
```

## Tokens

- `--input` — Form control border. (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 12%))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))

## Related

- [ComboBox](/design/components/combo-box.md)
- CheckboxGroup (not in the Kit yet)
- [DataGrid](/design/components/data-grid.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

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
      }
    },
    "defaultSelectedKeys": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "default": []
    },
    "inputValue": {
      "type": "string"
    },
    "loadOptions": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Server search. Stale requests are aborted and ignored, including after unmount."
    },
    "isLoading": {
      "type": "boolean",
      "default": false
    },
    "loadError": {
      "type": "string",
      "description": "External async error; pair with onRetry when the application owns fetching."
    },
    "createLabel": {
      "type": "string"
    },
    "placeholder": {
      "type": "string"
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "default": "default"
    },
    "emptyState": {
      "type": "string"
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

- `multi-combo-box/tones-and-selections` — Tones and selections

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

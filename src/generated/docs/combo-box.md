# ComboBox

> Text input with a filtered option list, same rows as Select, an empty state and an async mode.

- Status: **stable**
- Category: Forms
- Import: `import { ComboBox } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/combo-box

A text input with a filtered option list: type to narrow, arrows to move,
Enter to pick. Same option rows as Select (check, semantic leading, description,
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
| `className` | `string` |  | Classes for the root (label + input + help). Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `controlClassName` | `string` |  | Classes for the bordered control. |
| `defaultSelectedKey` | `Key` |  | **Deprecated:** yes. The initially selected option id (uncontrolled). |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `emptyState` | `ReactNode` | `"No results"` | Shown in the popover when nothing matches. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `filter` | `"contains" \| "startsWith" \| "none"` | `"contains"` | `"contains"` (default) / `"startsWith"` filter `items` as the user types. Options whose label or keyword is what was typed come first, then those that start with it ("usa" puts United States first), and Enter picks the first. `"none"` shows `items` as given — filter them yourself (e.g. server-side from `onInputChange`) for async search. |
| `isLoading` | `boolean` | `false` | Shows a spinner in the input while async results load. |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `onSelectionChange` | `((key: Key) => void)` |  | **Deprecated:** yes. Called with the newly selected id (`null` when cleared). |
| `placeholder` | `string` |  | Hint shown before a value is entered; use it to suggest the expected combo box input. |
| `selectedKey` | `Key` |  | **Deprecated:** yes. The selected option id (controlled). |
| `shape` | `ControlShape` | `"control"` | Corner radius of the frame, same names as Button `shape`. `control` (default, 6px) suits forms; `pill` matches SegmentedControl, FilterButton and Button in a toolbar. |
| `size` | `ControlSize` | `"md"` | `md` 32px (default) or `compact` 28px. |
| `variant` | `ControlVariant` | `"default"` | Visual treatment for the combo box; choose the variant that matches its context and emphasis. |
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
| `validate` | `((value: ComboBoxValidationValue<"single">) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |

## Examples

### Filtering

Shows filtering with ComboBox. Use it for picking one record from a long or searchable list (clients, people, projects).

Usage fragment · Supply the application values shown below.

```tsx
<ComboBox label="Client" items={clients} selectedKey={clientId} onSelectionChange={setClientId} />
```

### Async search

`filter="none"` + `onInputChange`: you fetch and pass the matching `items`; set `isLoading` while waiting.

Usage fragment · Supply the application values shown below.

```tsx
<ComboBox label="Client" filter="none" items={results} inputValue={query}
  onInputChange={setQuery} isLoading={isFetching} emptyState="No clients match" />
```

### Error

Shows error with ComboBox. Use it for picking one record from a long or searchable list (clients, people, projects).

Usage fragment · Supply the application values shown below.

```tsx
<ComboBox label="Owner" items={people} isRequired errorMessage="Pick an owner." />
```

### Project owner

Pass id and label pairs when people know the name they are looking for and would rather type it.

Usage fragment · Supply the application values shown below.

```tsx
<ComboBox
  label="Project owner"
  placeholder="Search people"
  items={[
    { id: "priya", label: "Priya Nair" },
    { id: "marco", label: "Marco Silva" },
    { id: "lena", label: "Lena Fischer" },
  ]}
/>
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control` — Default control height. (2rem)

## Related

- [Select](https://kit.revido.co/components/select.md)
- [SearchField](https://kit.revido.co/components/search-field.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `emptyState`, `label`, `description`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "className": {
      "type": "string",
      "description": "Classes for the root (label + input + help). Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "controlClassName": {
      "type": "string",
      "description": "Classes for the bordered control."
    },
    "items": {
      "type": "array",
      "items": {
        "anyOf": [
          {
            "$ref": "#/definitions/shared1"
          },
          {
            "type": "object",
            "properties": {
              "id": {
                "anyOf": [
                  {
                    "type": "string"
                  },
                  {
                    "type": "number"
                  }
                ]
              },
              "title": {
                "type": "string"
              },
              "items": {
                "type": "array",
                "items": {
                  "$ref": "#/definitions/shared1"
                }
              }
            },
            "required": [
              "id",
              "title",
              "items"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "label": {
                "type": "string"
              },
              "options": {
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Stable identifier for option; provide it when selection, linking or accessibility needs a persistent key."
                    },
                    "label": {
                      "$ref": "#/definitions/shared2"
                    },
                    "description": {
                      "$ref": "#/definitions/shared3"
                    },
                    "meta": {
                      "$ref": "#/definitions/shared4"
                    },
                    "leading": {
                      "$ref": "#/definitions/shared5"
                    },
                    "shortcut": {
                      "$ref": "#/definitions/shared15"
                    },
                    "isDisabled": {
                      "$ref": "#/definitions/shared16"
                    },
                    "disabledReason": {
                      "$ref": "#/definitions/shared17"
                    },
                    "tone": {
                      "$ref": "#/definitions/shared18"
                    },
                    "keywords": {
                      "$ref": "#/definitions/shared19"
                    }
                  },
                  "required": [
                    "id",
                    "label"
                  ],
                  "additionalProperties": false
                }
              }
            },
            "required": [
              "id",
              "options"
            ],
            "additionalProperties": false
          }
        ]
      },
      "description": "Options and/or sections (same shape as Select)."
    },
    "filter": {
      "type": "string",
      "enum": [
        "contains",
        "startsWith",
        "none"
      ],
      "description": "`\"contains\"` (default) / `\"startsWith\"` filter `items` as the user types. Options whose label or\nkeyword is what was typed come first, then those that start with it (\"usa\" puts United States\nfirst), and Enter picks the first.\n`\"none\"` shows `items` as given — filter them yourself (e.g. server-side\nfrom `onInputChange`) for async search.",
      "default": "contains"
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
      ],
      "description": "The selected option id (controlled)."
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
      ],
      "description": "The initially selected option id (uncontrolled)."
    },
    "isLoading": {
      "type": "boolean",
      "description": "Shows a spinner in the input while async results load.",
      "default": false
    },
    "emptyState": {
      "x-kit": "node",
      "description": "Shown in the popover when nothing matches.",
      "default": "No results"
    },
    "placeholder": {
      "type": "string",
      "description": "Hint shown before a value is entered; use it to suggest the expected combo box input."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "`md` 32px (default) or `compact` 28px.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the combo box; choose the variant that matches its context and emphasis.",
      "default": "default"
    },
    "shape": {
      "type": "string",
      "enum": [
        "control",
        "pill"
      ],
      "description": "Corner radius of the frame, same names as Button `shape`. `control` (default, 6px) suits forms; `pill` matches SegmentedControl, FilterButton and Button in a toolbar.",
      "default": "control"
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
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "items"
  ],
  "definitions": {
    "shared2": {
      "type": "string",
      "description": "Accessible name for the option; provide it when the control needs a clear label."
    },
    "shared3": {
      "type": "string",
      "description": "Supporting description below the option title; provide it when the title needs context."
    },
    "shared4": {
      "type": "string",
      "description": "Compact list-only metadata, such as a person's project or organization role."
    },
    "shared7": {
      "type": "string",
      "enum": [
        "bell",
        "check",
        "chevron-down",
        "chevron-left",
        "chevron-right",
        "chevron-up",
        "circle-help",
        "clipboard",
        "file-text",
        "flag",
        "folder-kanban",
        "folder-open",
        "inbox",
        "info",
        "mail",
        "message-square",
        "minus",
        "octagon-alert",
        "pencil",
        "plus",
        "search",
        "settings",
        "sparkles",
        "trash-2",
        "user",
        "users",
        "x",
        "revido-assistant"
      ]
    },
    "shared8": {
      "type": "string",
      "enum": [
        "danger",
        "default",
        "info",
        "primary",
        "secondary",
        "success",
        "tertiary",
        "warning"
      ]
    },
    "shared6": {
      "type": "object",
      "properties": {
        "kind": {
          "type": "string",
          "const": "icon"
        },
        "icon": {
          "$ref": "#/definitions/shared7"
        },
        "tone": {
          "$ref": "#/definitions/shared8"
        }
      },
      "required": [
        "kind",
        "icon"
      ],
      "additionalProperties": false
    },
    "shared10": {
      "type": "string",
      "enum": [
        "backlog",
        "blocked",
        "cancelled",
        "done",
        "in-progress",
        "in-review",
        "todo"
      ]
    },
    "shared9": {
      "type": "object",
      "properties": {
        "kind": {
          "type": "string",
          "const": "status"
        },
        "category": {
          "$ref": "#/definitions/shared10"
        },
        "color": {
          "type": "string"
        },
        "progress": {
          "type": "number"
        }
      },
      "required": [
        "kind",
        "category"
      ],
      "additionalProperties": false
    },
    "shared11": {
      "type": "object",
      "properties": {
        "kind": {
          "type": "string",
          "const": "avatar"
        },
        "name": {
          "type": "string"
        },
        "src": {
          "type": "string"
        },
        "shape": {
          "type": "string",
          "enum": [
            "person",
            "company"
          ]
        }
      },
      "required": [
        "kind",
        "name"
      ],
      "additionalProperties": false
    },
    "shared12": {
      "type": "object",
      "properties": {
        "kind": {
          "type": "string",
          "const": "color"
        },
        "color": {
          "type": "string"
        }
      },
      "required": [
        "kind",
        "color"
      ],
      "additionalProperties": false
    },
    "shared13": {
      "type": "object",
      "properties": {
        "kind": {
          "type": "string",
          "const": "flag"
        },
        "country": {
          "type": "string"
        }
      },
      "required": [
        "kind",
        "country"
      ],
      "additionalProperties": false
    },
    "shared14": {
      "type": "object",
      "properties": {
        "kind": {
          "type": "string",
          "const": "priority"
        },
        "level": {
          "type": "string",
          "enum": [
            "none",
            "low",
            "medium",
            "high",
            "urgent"
          ]
        }
      },
      "required": [
        "kind",
        "level"
      ],
      "additionalProperties": false
    },
    "shared5": {
      "oneOf": [
        {
          "$ref": "#/definitions/shared6"
        },
        {
          "$ref": "#/definitions/shared9"
        },
        {
          "$ref": "#/definitions/shared11"
        },
        {
          "$ref": "#/definitions/shared12"
        },
        {
          "$ref": "#/definitions/shared13"
        },
        {
          "$ref": "#/definitions/shared14"
        }
      ],
      "description": "Content placed before the main label in option; use it for an icon, avatar or other identifier."
    },
    "shared15": {
      "type": "string",
      "description": "Keyboard shortcut displayed by option; set it when the same action also has a registered shortcut."
    },
    "shared16": {
      "type": "boolean",
      "description": "Disable interaction with the option; use it when the action is unavailable."
    },
    "shared17": {
      "type": "string",
      "description": "Explain why the option cannot be used; provide it when disabling an available-looking action."
    },
    "shared18": {
      "type": "string",
      "enum": [
        "default",
        "danger"
      ],
      "description": "Semantic colour treatment for the option; choose it to convey status or action intent."
    },
    "shared19": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Extra search terms for option; provide them when users may search by synonyms."
    },
    "shared1": {
      "type": "object",
      "properties": {
        "label": {
          "$ref": "#/definitions/shared2"
        },
        "description": {
          "$ref": "#/definitions/shared3"
        },
        "meta": {
          "$ref": "#/definitions/shared4"
        },
        "leading": {
          "$ref": "#/definitions/shared5"
        },
        "shortcut": {
          "$ref": "#/definitions/shared15"
        },
        "isDisabled": {
          "$ref": "#/definitions/shared16"
        },
        "disabledReason": {
          "$ref": "#/definitions/shared17"
        },
        "tone": {
          "$ref": "#/definitions/shared18"
        },
        "keywords": {
          "$ref": "#/definitions/shared19"
        },
        "id": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "number"
            }
          ]
        }
      },
      "required": [
        "label",
        "id"
      ],
      "additionalProperties": false
    }
  }
}
```

### Events

```json
[
  {
    "name": "onSelectionChange",
    "payload": {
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

- `combo-box/project-owner` — Pass id and label pairs when people know the name they are looking for and would rather type it.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

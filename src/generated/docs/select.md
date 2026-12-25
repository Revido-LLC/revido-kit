# Select

> Single-choice popover. Pass items with id/label or nest SelectItem in SelectSection; control selectedKey with onSelectionChange, or initialize defaultSelectedKey.

- Status: **stable**
- Category: Forms
- Import: `import { Select, SelectItem, SelectSection } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/select

Pick one option from a list in a popover. Trigger is 32px (28 compact),
6px radius, raised surface; options are 28px rows with a check mark,
shared leading visuals and description, and can be grouped in sections.
Typeahead, arrow keys, Home/End, Escape.

Use when there are more than ~5 options or space is tight. Not for 2–5
always-visible choices (RadioGroup / segmented Tabs), not for long or
searchable lists (ComboBox), and not for actions (Menu).

## When to use

- Choose among more than five options or save space. Supply label or aria-label; items support leading, description and grouped sections.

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
| `className` | `string` |  | Classes for the root (label + trigger + help). Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `defaultSelectedKey` | `Key` |  | **Deprecated:** yes. The initially selected option id (uncontrolled). |
| `description` | `ReactNode` |  | One short sentence of help under the control. |
| `errorMessage` | `string \| ((validation: ValidationResult) => string)` |  | Error text shown while the field is invalid (or a function of the validation result). |
| `items` | `SelectItems` |  | Options and/or sections. Omit to pass `SelectItem` children instead. |
| `label` | `ReactNode` |  | Visible label. Omit only when an `aria-label` names the field. |
| `onSelectionChange` | `((key: Key) => void)` |  | **Deprecated:** yes. Called with the newly selected id. |
| `placeholder` | `string` | `"Select…"` | Text shown while nothing is selected. |
| `selectedKey` | `Key` |  | **Deprecated:** yes. The selected option id (controlled). `null` = nothing selected. |
| `shape` | `ControlShape` | `"control"` | Corner radius of the trigger, same names as Button `shape`. `control` (default, 6px) suits forms; `pill` matches SegmentedControl, FilterButton and Button in a toolbar. |
| `size` | `ControlSize` | `"md"` | `md` 32px (default) or `compact` 28px for tables, filters and toolbars. |
| `triggerClassName` | `string` |  | Classes for the trigger button. |
| `variant` | `ControlVariant` | `"default"` | Visual treatment for the select; choose the variant that matches its context and emphasis. |
| `autoComplete` | `string` |  | Describes the type of autocomplete functionality the input should provide if any. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefautocomplete). |
| `autoFocus` | `boolean` |  | Whether the element should receive focus on render. |
| `disabledKeys` | `Iterable<Key>` |  | The item keys that are disabled. These items cannot be selected, focused, or otherwise interacted with. |
| `form` | `string` |  | The `<form>` element to associate the input with. The value of this attribute must be the id of a `<form>` in the same document. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#form). |
| `isDisabled` | `boolean` |  | Whether the input is disabled. |
| `isInvalid` | `boolean` |  | Whether the input value is invalid. |
| `isRequired` | `boolean` |  | Whether user input is required on the input before form submission. |
| `name` | `string` |  | The name of the input, used when submitting an HTML form. |
| `render` | `DOMRenderFunction<"div", SelectRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `validate` | `((value: Key) => ValidationError \| true)` |  | A function that returns an error message if a given value is invalid. Validation errors are displayed to the user when the form is submitted if `validationBehavior="native"`. For realtime validation, use the `isInvalid` prop instead. |
| `validationBehavior` | `"native" \| "aria"` | `'native'` | Whether to use native HTML form validation to prevent form submission when the value is missing or invalid, or mark the field as required or invalid via ARIA. |

## Examples

### Status with glyphs and sections

Shows status with glyphs and sections with Select. Use it to choose among more than five options or save space. Supply label or aria-label; items support leading, description and grouped sections.

Usage fragment · Supply the application values shown below.

```tsx
const statuses = [{ id: "open", title: "Open", items: [
  statusOption("todo", "Not started", "todo"),
  statusOption("doing", "In progress", "in-progress"),
] }, { id: "closed", title: "Closed", items: [statusOption("done", "Done", "done")] }];
<Select label="Status" items={statuses} selectedKey={status} onSelectionChange={setStatus} />
```

### Icons and descriptions

Shows icons and descriptions with Select. Use it to choose among more than five options or save space. Supply label or aria-label; items support leading, description and grouped sections.

Usage fragment · Supply the application values shown below.

```tsx
<Select label="Visibility" items={[{ id: "me", label: "Only me", leading: { kind: "icon", icon: <User /> }, description: "Private draft" }]} />
```

### Compact, placeholder and error

Shows compact, placeholder and error with Select. Use it to choose among more than five options or save space. Supply label or aria-label; items support leading, description and grouped sections.

Usage fragment · Supply the application values shown below.

```tsx
<Select aria-label="Priority" size="compact" placeholder="Priority" items={priorityOptions()} />
```

### Hand-written sections

Shows hand-written sections with Select. Use it to choose among more than five options or save space. Supply label or aria-label; items support leading, description and grouped sections.

Usage fragment · Supply the application values shown below.

```tsx
<Select label="Assignee">
  <SelectSection title="Design"><SelectItem id="rodrigo" leading={personOption({ id: "rodrigo", name: "Rodrigo" }).leading}>Rodrigo</SelectItem></SelectSection>
</Select>
```

### Invoice status by stage

Group the options with SelectSection when a short list falls into clear stages.

Usage fragment · Supply the application values shown below.

```tsx
<Select label="Invoice status" defaultSelectedKey="sent">
  <SelectSection title="Open">
    <SelectItem id="draft">Draft</SelectItem>
    <SelectItem id="sent">Sent</SelectItem>
  </SelectSection>
  <SelectSection title="Closed">
    <SelectItem id="paid">Paid</SelectItem>
  </SelectSection>
</Select>
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [Option](https://kit.revido.co/components/option.md)
- [ComboBox](https://kit.revido.co/components/combo-box.md)
- [RadioGroup](https://kit.revido.co/components/radio-group.md)
- [Menu](https://kit.revido.co/components/menu.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `label`, `description`, `children`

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
      "description": "Classes for the root (label + trigger + help). Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "triggerClassName": {
      "type": "string",
      "description": "Classes for the trigger button."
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
      "description": "Options and/or sections. Omit to pass `SelectItem` children instead."
    },
    "children": {
      "x-kit": "node",
      "description": "Hand-written `SelectItem` / `SelectSection` children (when not using `items`)."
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
      "description": "The selected option id (controlled). `null` = nothing selected."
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
    "placeholder": {
      "type": "string",
      "description": "Text shown while nothing is selected.",
      "default": "Select…"
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "`md` 32px (default) or `compact` 28px for tables, filters and toolbars.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the select; choose the variant that matches its context and emphasis.",
      "default": "default"
    },
    "shape": {
      "type": "string",
      "enum": [
        "control",
        "pill"
      ],
      "description": "Corner radius of the trigger, same names as Button `shape`. `control` (default, 6px) suits forms; `pill` matches SegmentedControl, FilterButton and Button in a toolbar.",
      "default": "control"
    },
    "id": {
      "type": "string"
    },
    "isRequired": {
      "type": "boolean"
    },
    "isDisabled": {
      "type": "boolean"
    },
    "name": {
      "type": "string"
    },
    "form": {
      "type": "string"
    },
    "isOpen": {
      "type": "boolean"
    },
    "defaultOpen": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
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
      "type": "boolean"
    }
  }
]
```

## Candidates

- `select/invoice-status-by-stage` — Group the options with SelectSection when a short list falls into clear stages.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `errorMessage` — Function/render prop requires application code; it is not a literal or binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

# DisplayOptions

> Everything about how a list looks in one control: layout (Board / List), grouping, ordering, visible properties and options; a dot marks a customised view.

- Status: **stable**
- Category: Navigation
- Import: `import { DisplayOptions } from "@revido-llc/kit";`
- Live docs: /design/components/display-options

Everything about how a list looks, in one compact panel (Linear's Display):
one row per setting, every choice a dropdown — **Layout** (Board / List),
**Grouping**, **Ordering** (with a direction button) — then on/off view
**options** as switches and row **properties** as toggle chips. Pass
only what the view supports; missing settings don't show. The **Display**
button turns cobalt with a dot once anything differs from the view's
defaults, and the panel then offers **Reset to default**.

Controlled — persist `value` per view (URL / cookie / user settings). Pass it
as the `ViewToolbar` `display` slot, right next to `FilterButton` (filtering).

Localize Kit-owned accessible names, actions and announcements with
`KitProvider messages` (or nested `KitProvider messages`). Existing
label/empty-state props still take precedence. The complete catalog is in
`@revido-llc/kit/docs/localization.md`.

## When to use

- The single Display control of every list page's ViewToolbar, right next to Filter — layout, grouping and ordering live here, not in separate buttons.

## When not to use

- Filtering — use FilterBar.
- App-wide preferences — put them in settings.
- A view switch that is the page's main control (calendar Day / Week) — use SegmentedControl.

## Keyboard

- Enter / Space — open
- Tab — move through the layout, the grouping and ordering selects, the direction button, switches and property pills
- Enter / Space on a select — open its options
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `defaultValue` (required) | `DisplayValue` |  | The view's defaults: the button shows a dot when customised, and "Reset" returns here. |
| `onChange` (required) | `(next: DisplayValue) => void` |  |  |
| `value` (required) | `DisplayValue` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |
| `groupingRequired` | `boolean` | `false` | The view is always grouped: no "No grouping" choice. |
| `groupOptions` | `readonly DisplayChoice[]` |  | Fields a list can be grouped by ("No grouping" is offered unless `groupingRequired`). |
| `label` | `string` |  |  |
| `layoutLabel` | `string` |  | Label of the layout row when the choices aren't layouts (e.g. "View" for report types). |
| `layouts` | `readonly DisplayChoice[]` |  | Layouts of the same data (Board / List): the first setting row, with each layout's icon. |
| `orderings` | `readonly DisplayChoice[]` |  | Fields a list can be ordered by; a button beside the select flips the direction. |
| `properties` | `readonly DisplayChoice[]` | `[]` | Row / card properties the user can show or hide. |
| `settings` | `readonly DisplaySetting[]` | `[]` | Extra one-of-many settings, each a dropdown row after Ordering (e.g. Zoom). |
| `toggles` | `readonly DisplayChoice[]` | `[]` | On/off view options, e.g. "Show archived". |

## Examples

### Dutch localization

Translate the popover name, customised trigger and panel copy as well as the visible label. A partial catalog keeps English defaults for omitted keys.

```tsx
<KitProvider locale="nl-NL" messages={{
  "Display options": "Weergaveopties",
  "{label}, customised": "{label}, aangepast",
  "Grouping": "Groepering",
  "No grouping": "Geen groepering",
  "Reset to default": "Standaard herstellen",
}}>
  <DisplayOptions label="Weergave" value={display} defaultValue={defaults} onChange={setDisplay} />
</KitProvider>
```

### Layout, grouping, ordering and options

One Display control for a list page: Board / List across the top, then Grouping, Ordering (with direction), Properties and Options.

```tsx
<DisplayOptions
  layouts={[{ id: "board", label: "Board", leading: { kind: "icon", icon: <LayoutGrid /> } }, { id: "list", label: "List", leading: { kind: "icon", icon: <List /> } }]}
  groupOptions={groups}
  orderings={[{ id: "updated", label: "Updated" }, { id: "value", label: "Value" }]}
  properties={properties}
  toggles={[{ id: "archived", label: "Show archived" }]}
  value={display}
  defaultValue={defaults}
  onChange={setDisplay}
/>
```

### Default vs customised

The dot and cobalt tint say the view no longer matches its defaults.

```tsx
<DisplayOptions … value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />
```

### In the view toolbar

Group by assignee, hide properties, show empty groups — the list follows.

```tsx
<DisplayOptions groupOptions={groups} properties={properties} value={display} defaultValue={DEFAULT_DISPLAY} onChange={setDisplay} />
```

### Literal anatomy

Static component anatomy; bind events in the consuming app.

```tsx
<DisplayOptions value={{ properties: ["owner"] }} defaultValue={{ properties: ["owner"] }} properties={[{ id: "owner", label: "Owner" }]} />
```

## Tokens

- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--secondary` — Secondary (neutral) control fill. Dark: one step above popovers, so it still shows in dialogs, sheets and menus. (oklch(0.95 0.0029 75) / dark oklch(0.31 0.007 75))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))

## Related

- [ViewToolbar](/design/components/view-toolbar.md)
- [FilterBar](/design/components/filter-bar.md)
- [SegmentedControl](/design/components/segmented-control.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "layouts": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "Layouts of the same data (Board / List): the first setting row, with each layout's icon."
    },
    "layoutLabel": {
      "type": "string",
      "description": "Label of the layout row when the choices aren't layouts (e.g. \"View\" for report types)."
    },
    "groupOptions": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "Fields a list can be grouped by (\"No grouping\" is offered unless `groupingRequired`)."
    },
    "groupingRequired": {
      "type": "boolean",
      "description": "The view is always grouped: no \"No grouping\" choice.",
      "default": false
    },
    "orderings": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "Fields a list can be ordered by; a button beside the select flips the direction."
    },
    "settings": {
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
          "icon": {
            "x-kit": "node"
          },
          "options": {
            "type": "array",
            "items": {
              "$ref": "#/definitions/shared1"
            }
          }
        },
        "required": [
          "id",
          "label",
          "options"
        ],
        "additionalProperties": false
      },
      "description": "Extra one-of-many settings, each a dropdown row after Ordering (e.g. Zoom).",
      "default": []
    },
    "properties": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "Row / card properties the user can show or hide.",
      "default": []
    },
    "toggles": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "On/off view options, e.g. \"Show archived\".",
      "default": []
    },
    "value": {
      "type": "object",
      "properties": {
        "layout": {
          "type": "string",
          "description": "Current layout id (from `layouts`)."
        },
        "groupBy": {
          "type": "string",
          "description": "Group rows by this field; omit for no grouping."
        },
        "showEmptyGroups": {
          "type": "boolean",
          "description": "Show groups that have no rows."
        },
        "ordering": {
          "$ref": "#/definitions/shared14"
        },
        "properties": {
          "$ref": "#/definitions/shared15"
        },
        "options": {
          "$ref": "#/definitions/shared16"
        },
        "settings": {
          "$ref": "#/definitions/shared17"
        }
      },
      "required": [
        "properties"
      ],
      "additionalProperties": false
    },
    "defaultValue": {
      "type": "object",
      "properties": {
        "layout": {
          "type": "string",
          "description": "Current layout id (from `layouts`)."
        },
        "groupBy": {
          "type": "string",
          "description": "Group rows by this field; omit for no grouping."
        },
        "showEmptyGroups": {
          "type": "boolean",
          "description": "Show groups that have no rows."
        },
        "ordering": {
          "$ref": "#/definitions/shared14"
        },
        "properties": {
          "$ref": "#/definitions/shared15"
        },
        "options": {
          "$ref": "#/definitions/shared16"
        },
        "settings": {
          "$ref": "#/definitions/shared17"
        }
      },
      "required": [
        "properties"
      ],
      "additionalProperties": false,
      "description": "The view's defaults: the button shows a dot when customised, and \"Reset\" returns here."
    },
    "label": {
      "type": "string"
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "value",
    "defaultValue"
  ],
  "definitions": {
    "shared2": {
      "type": "boolean",
      "description": "Orderings only: `false` when the choice already fixes the order (\"Manual\norder\", \"Priority\") — no direction button then. Default `true`."
    },
    "shared3": {
      "type": "string",
      "description": "Compact list-only metadata, such as a person's project or organization role."
    },
    "shared6": {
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
        "x"
      ]
    },
    "shared7": {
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
    "shared5": {
      "type": "object",
      "properties": {
        "kind": {
          "type": "string",
          "const": "icon"
        },
        "icon": {
          "$ref": "#/definitions/shared6"
        },
        "tone": {
          "$ref": "#/definitions/shared7"
        }
      },
      "required": [
        "kind",
        "icon"
      ],
      "additionalProperties": false
    },
    "shared9": {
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
    "shared8": {
      "type": "object",
      "properties": {
        "kind": {
          "type": "string",
          "const": "status"
        },
        "category": {
          "$ref": "#/definitions/shared9"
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
    "shared10": {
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
    "shared11": {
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
      "type": "string",
      "enum": [
        "none",
        "low",
        "medium",
        "high",
        "urgent"
      ]
    },
    "shared12": {
      "type": "object",
      "properties": {
        "kind": {
          "type": "string",
          "const": "priority"
        },
        "level": {
          "$ref": "#/definitions/shared13"
        }
      },
      "required": [
        "kind",
        "level"
      ],
      "additionalProperties": false
    },
    "shared4": {
      "oneOf": [
        {
          "$ref": "#/definitions/shared5"
        },
        {
          "$ref": "#/definitions/shared8"
        },
        {
          "$ref": "#/definitions/shared10"
        },
        {
          "$ref": "#/definitions/shared11"
        },
        {
          "$ref": "#/definitions/shared12"
        }
      ]
    },
    "shared1": {
      "type": "object",
      "properties": {
        "directional": {
          "$ref": "#/definitions/shared2"
        },
        "id": {
          "type": "string"
        },
        "label": {
          "type": "string"
        },
        "description": {
          "type": "string"
        },
        "meta": {
          "$ref": "#/definitions/shared3"
        },
        "leading": {
          "$ref": "#/definitions/shared4"
        },
        "shortcut": {
          "type": "string"
        },
        "isDisabled": {
          "type": "boolean"
        },
        "disabledReason": {
          "type": "string"
        },
        "tone": {
          "type": "string",
          "enum": [
            "default",
            "danger"
          ]
        },
        "keywords": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      },
      "required": [
        "id",
        "label"
      ],
      "additionalProperties": false
    },
    "shared14": {
      "type": "object",
      "properties": {
        "field": {
          "type": "string"
        },
        "direction": {
          "type": "string",
          "enum": [
            "asc",
            "desc"
          ]
        }
      },
      "required": [
        "field",
        "direction"
      ],
      "additionalProperties": false,
      "description": "Sort field (from `orderings`) and direction."
    },
    "shared15": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Property ids shown on each row / card, in display order."
    },
    "shared16": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Ids of the view options (`toggles`) that are on, e.g. \"archived\"."
    },
    "shared17": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "string"
      },
      "description": "Values of the extra `settings`, by setting id."
    }
  }
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
      "type": "object",
      "properties": {
        "layout": {
          "type": "string",
          "description": "Current layout id (from `layouts`)."
        },
        "groupBy": {
          "type": "string",
          "description": "Group rows by this field; omit for no grouping."
        },
        "showEmptyGroups": {
          "type": "boolean",
          "description": "Show groups that have no rows."
        },
        "ordering": {
          "type": "object",
          "properties": {
            "field": {
              "type": "string"
            },
            "direction": {
              "type": "string",
              "enum": [
                "asc",
                "desc"
              ]
            }
          },
          "required": [
            "field",
            "direction"
          ],
          "additionalProperties": false,
          "description": "Sort field (from `orderings`) and direction."
        },
        "properties": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Property ids shown on each row / card, in display order."
        },
        "options": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Ids of the view options (`toggles`) that are on, e.g. \"archived\"."
        },
        "settings": {
          "type": "object",
          "properties": {},
          "additionalProperties": {
            "type": "string"
          },
          "description": "Values of the extra `settings`, by setting id."
        }
      },
      "required": [
        "properties"
      ],
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `display-options/literal-anatomy` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

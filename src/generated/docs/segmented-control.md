# SegmentedControl

> An exclusive pill switcher for alternate presentations of the same data. Same look and sliding pill as Tabs, but a radiogroup with no panels.

- Status: **stable**
- Category: Navigation
- Import: `import { SegmentedControl } from "@revido-llc/kit";`
- Live docs: /design/components/segmented-control

An exclusive switch for how the same data is shown: Board/List, Day/Week/Month,
or chart type. Use Tabs when each choice owns a panel of content, Switch for on/off,
and Select when there are more than about five choices. Arrow keys move
between choices; Space and Enter select the focused choice.

## When to use

- Switching Board and List views of one collection.
- Switching a calendar period or chart type.

## When not to use

- Switching sections that own their own content (tabpanels) — use Tabs.
- Turning a setting on or off — use Switch.
- More than about five choices — use Select.

## Keyboard

- ArrowLeft / ArrowRight — move focus
- Space / Enter — select focused option

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` (required) | `string` |  |  |
| `onChange` (required) | `(value: T) => void` |  |  |
| `options` (required) | `readonly SegmentedControlOption<T>[]` |  |  |
| `value` (required) | `T` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |
| `emphasis` | `"neutral" \| "primary"` | `"neutral"` | Strong selection for a primary workspace view; neutral keeps the compact toolbar treatment. |
| `hideLabelsBelow` | `"sm" \| "md"` |  | Hide the labels visually below this breakpoint (icons stay; the label stays the accessible name). For view switches in tight toolbars on small screens. Every option needs a `leading` visual. |
| `iconOnly` | `boolean` | `false` |  |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` |  |

## Examples

### View switcher

```tsx
<SegmentedControl aria-label="Project view" value={view} onChange={setView} options={[{ value: "board", label: "Board", leading: { kind: "icon", icon: <LayoutGrid /> } }, { value: "list", label: "List", leading: { kind: "icon", icon: <List /> } }]} />
```

### Sizes

```tsx
<SegmentedControl aria-label="View" size="sm" value={view} onChange={setView} options={viewOptions} />
```

### Icon only

```tsx
<SegmentedControl aria-label="Project view" iconOnly value={view} onChange={setView} options={viewOptions} />
```

### Compact on small screens

Labels hide below sm (icons stay; the label is still the accessible name) — for view switches in a ViewToolbar.

```tsx
<SegmentedControl aria-label="Project view" hideLabelsBelow="sm" value={view} onChange={setView} options={viewOptions} />
```

### Text only

```tsx
<SegmentedControl aria-label="Calendar period" value={period} onChange={setPeriod} options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
```

### Literal anatomy

Static component anatomy; bind events in the consuming app.

```tsx
<SegmentedControl aria-label="Layout" value="list" options={[{ value: "list", label: "List" }, { value: "board", label: "Board" }]} />
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--shadow-card` — Card elevation. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark none)
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)

## Related

- [Tabs](/design/components/tabs.md)
- [Switch](/design/components/switch.md)
- [Select](/design/components/select.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "value": {
      "type": "string"
    },
    "options": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string"
          },
          "description": {
            "type": "string"
          },
          "meta": {
            "type": "string",
            "description": "Compact list-only metadata, such as a person's project or organization role."
          },
          "leading": {
            "oneOf": [
              {
                "type": "object",
                "properties": {
                  "kind": {
                    "type": "string",
                    "const": "icon"
                  },
                  "icon": {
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
                  "tone": {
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
                  }
                },
                "required": [
                  "kind",
                  "icon"
                ],
                "additionalProperties": false
              },
              {
                "type": "object",
                "properties": {
                  "kind": {
                    "type": "string",
                    "const": "status"
                  },
                  "category": {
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
              {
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
              {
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
              {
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
              }
            ]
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
          },
          "value": {
            "type": "string"
          }
        },
        "required": [
          "label",
          "value"
        ],
        "additionalProperties": false
      }
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg"
      ],
      "default": "md"
    },
    "emphasis": {
      "type": "string",
      "enum": [
        "neutral",
        "primary"
      ],
      "description": "Strong selection for a primary workspace view; neutral keeps the compact toolbar treatment.",
      "default": "neutral"
    },
    "iconOnly": {
      "type": "boolean",
      "default": false
    },
    "hideLabelsBelow": {
      "type": "string",
      "enum": [
        "sm",
        "md"
      ],
      "description": "Hide the labels visually below this breakpoint (icons stay; the label stays\nthe accessible name). For view switches in tight toolbars on small screens.\nEvery option needs a `leading` visual."
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "value",
    "options",
    "aria-label"
  ]
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
      "type": "string"
    }
  }
]
```

## Candidates

- `segmented-control/literal-anatomy` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

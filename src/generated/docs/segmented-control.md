# SegmentedControl

> An exclusive pill switcher for alternate presentations of the same data. Same look and sliding pill as Tabs, but a radiogroup with no panels.

- Status: **stable**
- Category: Navigation
- Import: `import { SegmentedControl } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/segmented-control

An exclusive switch for how the same data is shown: Board/List, Day/Week/Month,
or chart type. Use Tabs when each choice owns a panel of content, Switch for on/off,
and Select when there are more than about five choices. Arrow keys move
between choices; Space and Enter select the focused choice. When the options
are wider than the room available, the track scrolls sideways with a fade at
each edge that hides more, and keeps the selected choice in view.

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
| `aria-label` (required) | `string` |  | Accessible name for the segmented control; provide it when the control needs a clear label. |
| `onChange` (required) | `(value: T) => void` |  | Receive changes from the segmented control; use it to update controlled application state. |
| `options` (required) | `readonly SegmentedControlOption<T>[]` |  | Options rendered by the segmented control; provide them when configuring its content. |
| `value` (required) | `T` |  | Controlled value displayed by the segmented control; provide it when the application owns the current value. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `emphasis` | `"neutral" \| "primary"` | `"neutral"` | Strong selection for a primary workspace view; neutral keeps the compact toolbar treatment. |
| `hideLabelsBelow` | `"sm" \| "md"` |  | Hide the labels visually below this breakpoint (icons stay; the label stays the accessible name). For view switches in tight toolbars on small screens. Every option needs a `leading` visual. |
| `iconOnly` | `boolean` | `false` | Show only option icons in segmented control; use it when an accessible label is still provided. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Control size for the segmented control; choose a compact size in dense layouts or a larger size for touch targets. |

## Examples

### View switcher

Shows view switcher with SegmentedControl. Use it for switching Board and List views of one collection.

Usage fragment · Supply the application values shown below.

```tsx
<SegmentedControl aria-label="Project view" value={view} onChange={setView} options={[{ value: "board", label: "Board", leading: { kind: "icon", icon: <LayoutGrid /> } }, { value: "list", label: "List", leading: { kind: "icon", icon: <List /> } }]} />
```

### Sizes

Shows sizes with SegmentedControl. Use it for switching Board and List views of one collection.

Usage fragment · Supply the application values shown below.

```tsx
<SegmentedControl aria-label="View" size="sm" value={view} onChange={setView} options={viewOptions} />
```

### Icon only

Shows icon only with SegmentedControl. Use it for switching Board and List views of one collection.

Usage fragment · Supply the application values shown below.

```tsx
<SegmentedControl aria-label="Project view" iconOnly value={view} onChange={setView} options={viewOptions} />
```

### Compact on small screens

Labels hide below sm (icons stay; the label is still the accessible name) — for view switches in a ViewToolbar.

Usage fragment · Supply the application values shown below.

```tsx
<SegmentedControl aria-label="Project view" hideLabelsBelow="sm" value={view} onChange={setView} options={viewOptions} />
```

### Text only

Shows text only with SegmentedControl. Use it for switching Board and List views of one collection.

Usage fragment · Supply the application values shown below.

```tsx
<SegmentedControl aria-label="Calendar period" value={period} onChange={setPeriod} options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
```

### List or board

Offer two or three views of the same data, and keep the chosen one in state or the URL.

Usage fragment · Supply the application values shown below.

```tsx
<SegmentedControl
  aria-label="Task layout"
  value="list"
  onChange={setLayout}
  options={[
    { value: "list", label: "List" },
    { value: "board", label: "Board" },
  ]}
/>
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--shadow-card` — Card elevation, scaled by the theme's shadow.card. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark 0 0 #0000)
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-button` — Buttons, icon buttons, segmented tabs and button toolbars. A full pill unless the theme sets radius.button. (9999px)

## Related

- [Tabs](https://kit.revido.co/components/tabs.md)
- [Switch](https://kit.revido.co/components/switch.md)
- [Select](https://kit.revido.co/components/select.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "value": {
      "type": "string",
      "description": "Controlled value displayed by the segmented control; provide it when the application owns the current value."
    },
    "options": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string",
            "description": "Accessible name for the option; provide it when the control needs a clear label."
          },
          "description": {
            "type": "string",
            "description": "Supporting description below the option title; provide it when the title needs context."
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
                      "x",
                      "revido-assistant"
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
            ],
            "description": "Content placed before the main label in option; use it for an icon, avatar or other identifier."
          },
          "shortcut": {
            "type": "string",
            "description": "Keyboard shortcut displayed by option; set it when the same action also has a registered shortcut."
          },
          "isDisabled": {
            "type": "boolean",
            "description": "Disable interaction with the option; use it when the action is unavailable."
          },
          "disabledReason": {
            "type": "string",
            "description": "Explain why the option cannot be used; provide it when disabling an available-looking action."
          },
          "tone": {
            "type": "string",
            "enum": [
              "default",
              "danger"
            ],
            "description": "Semantic colour treatment for the option; choose it to convey status or action intent."
          },
          "keywords": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "description": "Extra search terms for option; provide them when users may search by synonyms."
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
      },
      "description": "Options rendered by the segmented control; provide them when configuring its content."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg"
      ],
      "description": "Control size for the segmented control; choose a compact size in dense layouts or a larger size for touch targets.",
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
      "description": "Show only option icons in segmented control; use it when an accessible label is still provided.",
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
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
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

- `segmented-control/list-or-board` — Offer two or three views of the same data, and keep the chosen one in state or the URL.

## Unsupported props

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.

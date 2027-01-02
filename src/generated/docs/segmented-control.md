# SegmentedControl

> An exclusive pill switcher for alternate presentations of the same data. Same look and sliding pill as Tabs, but a radiogroup with no panels.

- Status: **stable**
- Category: Navigation
- Import: `import { SegmentedControl } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/segmented-control

An exclusive switch for how the same data is shown: Board/List, Day/Week/Month,
or chart type. Use Tabs when each choice owns a panel of content, Switch for on/off,
and Select when there are more than about five choices. Tab reaches the chosen
option and the arrow keys choose the next one, so `onChange` runs for each option
passed on the way; `keyboardActivation="manual"` waits for Space or Enter. Inside
a Toolbar the arrow keys always move only the focus. When the options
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

- Tab — reach the chosen option
- Arrow keys — choose the next or previous option, and wrap around; with keyboardActivation="manual" and inside a Toolbar they only move the focus
- Space / Enter — choose the focused option

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` (required) | `string` |  | Accessible name of the group. |
| `onChange` (required) | `(value: T) => void` |  | Called with the value of the option the person picks. |
| `options` (required) | `readonly SegmentedControlOption<T>[]` |  | The choices, in order. |
| `value` (required) | `T` |  | Value of the selected option. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `emphasis` | `"neutral" \| "primary"` | `"neutral"` | Strong selection for a primary workspace view; neutral keeps the compact toolbar treatment. |
| `hideLabelsBelow` | `"sm" \| "md"` |  | Hide the labels visually below this breakpoint (icons stay; the label stays the accessible name). For view switches in tight toolbars on small screens. Every option needs a `leading` visual. |
| `iconOnly` | `boolean` | `false` | Shows only the icons; each label becomes the accessible name and a tooltip. |
| `keyboardActivation` | `"automatic" \| "manual"` | `"automatic"` | What the arrow keys do. `automatic` chooses each option they reach, as in every radio group. `manual` only moves the focus until Space or Enter: for choices that start slow work, such as loading a large report. |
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
- `--radius-button` — Buttons, icon buttons, segmented tabs and button toolbars. As round as fields unless the theme sets radius.button; 9999 is a full pill. (0.5rem)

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
      "description": "Value of the selected option."
    },
    "options": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string",
            "description": "Visible text of the option, and its accessible name."
          },
          "description": {
            "type": "string",
            "description": "Supporting line, for a label that needs context."
          },
          "meta": {
            "type": "string",
            "description": "Short extra text in lists, such as a person's role."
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
            "description": "Icon, avatar, status or other visual before the label."
          },
          "shortcut": {
            "type": "string",
            "description": "Shows a keyboard shortcut; the app registers the shortcut itself."
          },
          "isDisabled": {
            "type": "boolean",
            "description": "The option cannot be chosen now."
          },
          "disabledReason": {
            "type": "string",
            "description": "With `isDisabled`, why the option cannot be chosen."
          },
          "tone": {
            "type": "string",
            "enum": [
              "default",
              "danger"
            ],
            "description": "Colour by intent: `danger` for a destructive action."
          },
          "keywords": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "description": "Extra search terms, such as synonyms."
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
      "description": "The choices, in order."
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
      "description": "Shows only the icons; each label becomes the accessible name and a tooltip.",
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
    "keyboardActivation": {
      "type": "string",
      "enum": [
        "automatic",
        "manual"
      ],
      "description": "What the arrow keys do. `automatic` chooses each option they reach, as in every radio group. `manual` only moves\nthe focus until Space or Enter: for choices that start slow work, such as loading a large report.",
      "default": "automatic"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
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

- `onChange` — Event handler; use component events/actions with an app binding.

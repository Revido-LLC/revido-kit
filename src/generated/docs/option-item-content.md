# OptionItemContent

> Shared option row anatomy.

- Status: **stable**
- Category: Data display
- Import: `import { OptionItemContent } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/option-item-content

Shared option row anatomy. Interactive parents own focus and selection;
this renderer owns all leading, label, shortcut and selection metrics.
Custom lists can use textSlots for React Aria or ordinary spans otherwise.

## When to use

- Use OptionItemContent in Option.

## When not to use

- Use Option for the full pattern.

## Keyboard

- This data model has no keyboard handler; the owning picker handles option navigation and selection.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `ReactNode` |  | Text of the option. |
| `description` | `ReactNode` |  | Supporting line below the text. |
| `descriptionId` | `string` |  | Element id of the description, for `aria-describedby`. |
| `disabledReason` | `string` |  | Why the option cannot be chosen; shown below the text. |
| `hasSubmenu` | `boolean` |  | Shows the arrow of an item that opens a submenu. |
| `hideLabel` | `boolean` | `false` | Leaves the text out, for an icon-only control that has its own accessible name. |
| `inheritIconColor` | `boolean` |  | Match a selected control's foreground instead of the icon's default muted tone. |
| `isSelected` | `boolean` | `false` | Shows the option as selected. |
| `labelClassName` | `string` |  | Placement classes for the label. |
| `leading` | `LeadingVisual` |  | Icon, avatar, status or other visual before the text. An element of your own, such as an `Avatar`, keeps its size. |
| `meta` | `string` |  | Neutral role/category chip, shown beside the name in lists only. |
| `presentation` | `"list" \| "value"` | `"list"` | Closed controls omit description, shortcut and selection chrome. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"none"` | Selection mark that matches the owning picker. |
| `shortcut` | `string` |  | Shows a keyboard shortcut; the app registers the shortcut itself. |
| `textSlots` | `boolean` | `false` | RAC list primitives associate Text slots with their accessible labels. |
| `tone` | `"default" \| "danger"` | `"default"` | Colour by intent: `danger` for a destructive action. |
| `trailing` | `ReactNode` |  | Metadata or a control after the text. |

See [Option](https://kit.revido.co/components/option.md) for the complete composition.

## Examples

### Compact values

Shows OptionItemContent in the Option pattern. Use it when composing that part of Option.

Usage fragment · Supply the application values shown below.

```tsx
<OptionItemContent label="In progress" leading={statusOption("active", "In progress", "in-progress").leading} presentation="value" />
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `border-input`

## Related

- [Select](https://kit.revido.co/components/select.md)
- [ComboBox](https://kit.revido.co/components/combo-box.md)
- [Menu](https://kit.revido.co/components/menu.md)
- [Command](https://kit.revido.co/components/command.md)
- [PropertySelect](https://kit.revido.co/components/property-select.md)
- [FilterBar](https://kit.revido.co/components/filter-bar.md)
- [StatusIcon](https://kit.revido.co/components/status-icon.md)
- [Avatar](https://kit.revido.co/components/avatar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `label`, `description`, `leading`, `trailing`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "x-kit": "node",
      "description": "Text of the option."
    },
    "description": {
      "x-kit": "node",
      "description": "Supporting line below the text."
    },
    "meta": {
      "type": "string",
      "description": "Neutral role/category chip, shown beside the name in lists only."
    },
    "leading": {
      "anyOf": [
        {
          "x-kit": "node"
        },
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
      "description": "Icon, avatar, status or other visual before the text. An element of your own, such as an `Avatar`, keeps its size."
    },
    "shortcut": {
      "type": "string",
      "description": "Shows a keyboard shortcut; the app registers the shortcut itself."
    },
    "disabledReason": {
      "type": "string",
      "description": "Why the option cannot be chosen; shown below the text."
    },
    "tone": {
      "type": "string",
      "enum": [
        "default",
        "danger"
      ],
      "description": "Colour by intent: `danger` for a destructive action.",
      "default": "default"
    },
    "selectionMode": {
      "type": "string",
      "enum": [
        "none",
        "single",
        "multiple"
      ],
      "description": "Selection mark that matches the owning picker.",
      "default": "none"
    },
    "isSelected": {
      "type": "boolean",
      "description": "Shows the option as selected.",
      "default": false
    },
    "presentation": {
      "type": "string",
      "enum": [
        "list",
        "value"
      ],
      "description": "Closed controls omit description, shortcut and selection chrome.",
      "default": "list"
    },
    "textSlots": {
      "type": "boolean",
      "description": "RAC list primitives associate Text slots with their accessible labels.",
      "default": false
    },
    "labelClassName": {
      "type": "string",
      "description": "Placement classes for the label."
    },
    "descriptionId": {
      "type": "string",
      "description": "Element id of the description, for `aria-describedby`."
    },
    "hideLabel": {
      "type": "boolean",
      "description": "Leaves the text out, for an icon-only control that has its own accessible name.",
      "default": false
    },
    "inheritIconColor": {
      "type": "boolean",
      "description": "Match a selected control's foreground instead of the icon's default muted tone."
    },
    "hasSubmenu": {
      "type": "boolean",
      "description": "Shows the arrow of an item that opens a submenu."
    },
    "trailing": {
      "x-kit": "node",
      "description": "Metadata or a control after the text."
    }
  },
  "additionalProperties": false,
  "required": [
    "label"
  ]
}
```

## Candidates

- `option-item-content/option-marks-outside-a-picker#projects` — Reuse the same marks in rows and summaries, so a value looks the same everywhere.
- `option-item-content/option-marks-outside-a-picker#in-progress` — Reuse the same marks in rows and summaries, so a value looks the same everywhere.

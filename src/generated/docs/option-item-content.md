# OptionItemContent

> Shared option row anatomy.

- Status: **stable**
- Category: Data display
- Import: `import { type OptionItemContent } from "@revido/kit";`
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
| `label` (required) | `ReactNode` |  | Accessible name for the option item content; provide it when the control needs a clear label. |
| `description` | `ReactNode` |  | Supporting description below the command item title; provide it when the title needs context. |
| `descriptionId` | `string` |  | ID of supporting description text for option item content; provide it to connect the option to accessible help. |
| `disabledReason` | `string` |  | Explain why the command item cannot be used; provide it when disabling an available-looking action. |
| `hasSubmenu` | `boolean` |  | Controls whether the option item content submenu is shown or enabled; set it when that state applies. |
| `hideLabel` | `boolean` | `false` | Text for the hide control in the option item content; customize it for the surrounding action. |
| `inheritIconColor` | `boolean` |  | Match a selected control's foreground instead of the icon's default muted tone. |
| `isSelected` | `boolean` | `false` | Controlled selected for the command item; provide it when the application owns this state. |
| `labelClassName` | `string` |  | Layout classes for the label in option item content; use them only when the parent layout requires placement. |
| `leading` | `OptionLeading` |  | Content placed before the main label in command item; use it for an icon, avatar or other identifier. |
| `meta` | `string` |  | Neutral role/category chip, shown beside the name in lists only. |
| `presentation` | `"list" \| "value"` | `"list"` | Closed controls omit description, shortcut and selection chrome. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"none"` | Single or multiple selection treatment for command item; set it to match the owning picker. |
| `shortcut` | `string` |  | Keyboard shortcut displayed by option item content; set it when the same action also has a registered shortcut. |
| `textSlots` | `boolean` | `false` | RAC list primitives associate Text slots with their accessible labels. |
| `tone` | `"default" \| "danger"` | `"default"` | Semantic colour treatment for the command item; choose it to convey status or action intent. |
| `trailing` | `ReactNode` |  | Content placed after the main label in command item; use it for metadata or a secondary control. |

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
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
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

- Slots: `label`, `description`, `trailing`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "x-kit": "node",
      "description": "Accessible name for the option item content; provide it when the control needs a clear label."
    },
    "description": {
      "x-kit": "node",
      "description": "Supporting description below the command item title; provide it when the title needs context."
    },
    "meta": {
      "type": "string",
      "description": "Neutral role/category chip, shown beside the name in lists only."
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
      "description": "Content placed before the main label in command item; use it for an icon, avatar or other identifier."
    },
    "shortcut": {
      "type": "string",
      "description": "Keyboard shortcut displayed by option item content; set it when the same action also has a registered shortcut."
    },
    "disabledReason": {
      "type": "string",
      "description": "Explain why the command item cannot be used; provide it when disabling an available-looking action."
    },
    "tone": {
      "type": "string",
      "enum": [
        "default",
        "danger"
      ],
      "description": "Semantic colour treatment for the command item; choose it to convey status or action intent.",
      "default": "default"
    },
    "selectionMode": {
      "type": "string",
      "enum": [
        "none",
        "single",
        "multiple"
      ],
      "description": "Single or multiple selection treatment for command item; set it to match the owning picker.",
      "default": "none"
    },
    "isSelected": {
      "type": "boolean",
      "description": "Controlled selected for the command item; provide it when the application owns this state.",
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
      "description": "Layout classes for the label in option item content; use them only when the parent layout requires placement."
    },
    "descriptionId": {
      "type": "string",
      "description": "ID of supporting description text for option item content; provide it to connect the option to accessible help."
    },
    "hideLabel": {
      "type": "boolean",
      "description": "Text for the hide control in the option item content; customize it for the surrounding action.",
      "default": false
    },
    "inheritIconColor": {
      "type": "boolean",
      "description": "Match a selected control's foreground instead of the icon's default muted tone."
    },
    "hasSubmenu": {
      "type": "boolean",
      "description": "Controls whether the option item content submenu is shown or enabled; set it when that state applies."
    },
    "trailing": {
      "x-kit": "node",
      "description": "Content placed after the main label in command item; use it for metadata or a secondary control."
    }
  },
  "additionalProperties": false,
  "required": [
    "label"
  ]
}
```

## Candidates

- `option-item-content/literal-anatomy#projects` — Row, registered icon name, leading and property primitives side by side; the Status property is live.
- `option-item-content/literal-anatomy#in-progress` — Row, registered icon name, leading and property primitives side by side; the Status property is live.

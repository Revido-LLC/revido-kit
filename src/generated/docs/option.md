# Option

> One semantic option model and renderer for labels, leading visuals, descriptions, shortcuts and selection across Kit controls.

- Status: **stable**
- Category: Data display
- Import: `import { type Option, OptionItemContent, OptionLeadingContent, PriorityIcon, statusOption, priorityOptions, personOption } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/option

One choice or action. Its visual meaning is independent of the control.

## When to use

- Colour properties show swatches (`kind: "color"`), never a generic icon.
- Define choices once and pass them to Select, ComboBox, PropertySelect, Menu or Command.
- Use statusOption, priorityOptions and personOption for workflow status, priority and people. personOption accepts email keywords and a searchable role chip shown only in the list.
- Use OptionItemContent when composing a custom row or compact selected value.

## When not to use

- Standalone actions — use Button.
- Standalone status labels or avatars — use StatusLabel or Avatar.

## Keyboard

- This data model has no keyboard handler; the owning picker handles option navigation and selection.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` (required) | `string` |  | Stable identifier, used for selection, links and accessibility. |
| `label` (required) | `string` |  | Visible text of the option, and its accessible name. |
| `description` | `string` |  | Supporting line, for a label that needs context. |
| `disabledReason` | `string` |  | With `isDisabled`, why the option cannot be chosen. |
| `isDisabled` | `boolean` |  | The option cannot be chosen now. |
| `keywords` | `string[]` |  | Extra search terms, such as synonyms. |
| `leading` | `OptionLeading` |  | Icon, avatar, status or other visual before the label. |
| `meta` | `string` |  | Compact list-only metadata, such as a person's project or organization role. |
| `shortcut` | `string` |  | Shows a keyboard shortcut; the app registers the shortcut itself. |
| `tone` | `"default" \| "danger"` |  | Colour by intent: `danger` for a destructive action. |

## Examples

### Leading kinds across controls

Icon, status, avatar, color, flag and priority share the same leading box in each control. Changing a row updates all four values.

Usage fragment · Supply the application values shown below.

```tsx
const statuses = [statusOption("todo", "Not started", "todo"), statusOption("active", "In progress", "in-progress"), statusOption("done", "Done", "done")];
<Select label="Status" items={statuses} selectedKey={status} onSelectionChange={setStatus} />
<ComboBox label="Status" items={statuses} selectedKey={status} onSelectionChange={setStatus} />
<Menu selectionMode="single" selectedKeys={[status]} onAction={setStatus}>
  {statuses.map((option) => <MenuItem key={option.id} id={option.id} leading={option.leading}>{option.label}</MenuItem>)}
</Menu>
<PropertySelect label="Status" options={statuses} value={status} onChange={setStatus} />
```

### Workflow presets

Status categories use their glyphs; priorities use bars or the urgent alert; people keep their avatar in both the list and selected value.

Usage fragment · Supply the application values shown below.

```tsx
const statuses = [statusOption("todo", "Not started", "todo"), statusOption("active", "In progress", "in-progress"), statusOption("done", "Done", "done")];
const priorities = priorityOptions();
const people = [personOption({ id: "ana", name: "Ana Costa", email: "ana@revido.co", role: "Developer" })];
<PropertySelect label="Status" options={statuses} value={status} onChange={setStatus} />
<PropertySelect label="Priority" options={priorities} value={priority} onChange={setPriority} />
<PropertySelect label="Assignee" searchable options={people} value={assignee} onChange={setAssignee} allowNone noneLabel="Unassigned" />
```

### Row anatomy and states

The renderer owns layout; the parent control owns focus and disabled behavior. Single selection reserves a trailing check; multiple selection uses a leading checkbox.

Usage fragment · Supply the application values shown below.

```tsx
<MenuItem leading={{ kind: "icon", icon: <Pencil /> }} description="Update the title and properties" shortcut="E">Edit feature</MenuItem>
<MenuItem leading={{ kind: "icon", icon: <Trash2 />, tone: "danger" }} tone="danger" isDisabled disabledReason="Complete its tasks before deleting">Delete feature</MenuItem>
```

### Compact values

Selected values keep the same leading visual and label while omitting list descriptions, shortcut hints and selection marks.

Usage fragment · Supply the application values shown below.

```tsx
<OptionItemContent label="In progress" leading={statusOption("active", "In progress", "in-progress").leading} presentation="value" />
```

### Option marks outside a picker

Reuse the same marks in rows and summaries, so a value looks the same everywhere.

Usage fragment · Supply the application values shown below.

```tsx
<OptionItemContent label="Projects" leading={{ kind: "icon", icon: "folder-kanban", tone: "primary" }} />
<OptionItemContent label="In progress" leading={{ kind: "status", category: "in-progress" }} />
<OptionLeadingContent leading={{ kind: "avatar", name: "Priya Nair" }} />
<PriorityIcon level="high" />
<PropertySelect label="Status" value="todo" onChange={setStatus} options={[{ id: "todo", label: "Todo" }, { id: "done", label: "Done" }]} />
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

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "description": "Stable identifier, used for selection, links and accessibility."
    },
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
    }
  },
  "additionalProperties": false,
  "required": [
    "id",
    "label"
  ]
}
```

## Candidates

- `option/leading-kinds-across-controls` — Icon, status, avatar, color, flag and priority share the same leading box in each control. Changing a row updates all four values. (documented: Public data model has no runtime component to compose.)

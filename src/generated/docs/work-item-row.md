# WorkItemRow

> Related work items with fixed estimate, progress, status, assignee and priority columns, inline rename and independent controls.

- Status: **stable**
- Category: Data display
- Import: `import { WorkItemRow, WorkItemList } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/work-item-row

Shared related-work row: leading → identifier → truncated title → aligned metadata →
reviewer → quick actions. Kit status/assignee/priority controls and SP/progress
metadata share fixed trailing columns, including empty values. Partial progress
is encoded in the status glyph and a quiet percentage. Default rows are 36px;
compact drawer rows are 32px, with a second metadata line in narrow containers.
The record button and controls are siblings, never nested interactive elements.
The title owns remaining width. Identifiers truncate with their full value in
a native tooltip; leading/metadata are bounded. Hidden actions and the hover
pencil use display:none, so they reserve no title space. Use always-visible icon
PropertySelect controls for status, priority and assignee in compact lists.
Enter/Space opens; F2 or the pencil renames. Enter/blur trims and saves, Escape
cancels, unchanged/empty names do nothing. Failed writes keep the draft.
Use within WorkItemList for arrow navigation. Not for multi-select or table data.

## When to use

- Child tasks, features, bugs or dependency records inside a record section.
- Compact collections that open canonical records and allow quick edits.

## When not to use

- Selectable collections: use ListView.
- Sortable multi-column admin data: use DataTable.

## Keyboard

- ↑/↓, Home/End move between record buttons in WorkItemList.
- Enter/Space opens the record; Tab reaches sibling controls.
- F2 or pencil renames; Enter/blur saves, Escape cancels.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `item` (required) | `T` |  | Work item rendered by work item row; provide it when the row represents a particular task. |
| `actions` | `ReactNode` |  | Quick controls. Use icon PropertySelect controls and actionsAlwaysVisible in compact rows. |
| `actionsAlwaysVisible` | `boolean` | `false` | Touch always reveals controls, regardless of this desktop override. |
| `compact` | `boolean` |  | Use the denser presentation of work item row; enable it in narrow or information-dense layouts. |
| `identifier` | `ReactNode` |  | Muted, tabular record identifier; kept separate from the title. |
| `leading` | `ReactNode \| OptionLeading` |  | Status, priority, type glyphs or icon pickers; siblings of the open button. |
| `metadata` | `ReactNode` |  | Quiet progress, story points, avatars and read-only status. |
| `onNameChange` | `((id: string, name: string) => void \| Promise<void>)` |  | Canonical rename adapter. Reject to retain the draft and expose retry. |
| `onOpen` | `((item: T) => void)` |  | Omit for a read-only summary without record-button semantics. |
| `reviewer` | `ReactNode` |  | Reviewer content shown by work item row; provide it when the work item has an assigned reviewer. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Densities

Shows densities with WorkItemRow. Use it for child tasks, features, bugs or dependency records inside a record section.

Usage fragment · Supply the application values shown below.

```tsx
<WorkItemList aria-label="Tasks" compact>
  <WorkItemRow item={task} identifier={task.display_id} onOpen={openTask}
    onNameChange={renameTask} leading={<PropertySelect label="Status" presentation="icon" size="xs" {...statusProps} />}
    metadata={<ProgressPill variant="ghost" value={40} />} actions={quickIconControls} actionsAlwaysVisible />
  <InlineAddRow label="Add task" onCreate={createTask} />
</WorkItemList>
```

### Read-only summary

Shows read-only summary with WorkItemRow. Use it for child tasks, features, bugs or dependency records inside a record section.

Usage fragment · Supply the application values shown below.

```tsx
<WorkItemList aria-label="Feature summary" compact>
  <WorkItemRow item={feature} identifier="APP-1" leading={{ kind: "status", category: "done" }}
    metadata={<Badge size="sm" tone="success">Done</Badge>} />
</WorkItemList>
```

### Always-visible quick actions

Shows always-visible quick actions with WorkItemRow. Use it for child tasks, features, bugs or dependency records inside a record section.

Usage fragment · Supply the application values shown below.

```tsx
<WorkItemRow item={task} onOpen={openTask}
  leading={<PropertySelect label="Status" presentation="icon" size="xs" {...statusProps} />}
  actions={<><PropertySelect label="Priority" presentation="icon" size="xs" {...priorityProps} />
    <PropertySelect label="Assignee" presentation="icon" size="xs" {...assigneeProps} /></>}
  actionsAlwaysVisible />
```

## Tokens

- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `h-control`
- `h-row`

## Related

- [InlineAddRow](https://kit.revido.co/components/inline-add-row.md)
- [Option](https://kit.revido.co/components/option.md)
- [StatusIcon](https://kit.revido.co/components/status-icon.md)
- [Avatar](https://kit.revido.co/components/avatar.md)
- [ProgressPill](https://kit.revido.co/components/progress-pill.md)
- [PropertySelect](https://kit.revido.co/components/property-select.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `identifier`, `leading`, `metadata`, `reviewer`, `actions`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "item": {
      "x-kit-unsupported": "Unresolved generic T requires an app binding.",
      "description": "Work item rendered by work item row; provide it when the row represents a particular task."
    },
    "identifier": {
      "x-kit": "node",
      "description": "Muted, tabular record identifier; kept separate from the title."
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
      "description": "Status, priority, type glyphs or icon pickers; siblings of the open button."
    },
    "metadata": {
      "x-kit": "node",
      "description": "Quiet progress, story points, avatars and read-only status."
    },
    "reviewer": {
      "x-kit": "node",
      "description": "Reviewer content shown by work item row; provide it when the work item has an assigned reviewer."
    },
    "actions": {
      "x-kit": "node",
      "description": "Quick controls. Use icon PropertySelect controls and actionsAlwaysVisible in compact rows."
    },
    "actionsAlwaysVisible": {
      "type": "boolean",
      "description": "Touch always reveals controls, regardless of this desktop override.",
      "default": false
    },
    "compact": {
      "type": "boolean",
      "description": "Use the denser presentation of work item row; enable it in narrow or information-dense layouts."
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "item"
  ]
}
```

### Events

```json
[
  {
    "name": "onOpen",
    "payload": {
      "x-kit-unsupported": "Unresolved generic T requires an app binding."
    }
  },
  {
    "name": "onNameChange",
    "payload": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "name": {
          "type": "string"
        }
      },
      "required": [
        "id",
        "name"
      ],
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `work-item-row/densities` — Shows densities with WorkItemRow. Use it for child tasks, features, bugs or dependency records inside a record section. (documented: Prop item is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `item` — Unresolved generic T requires an app binding.
- `onOpen.payload` — Unresolved generic T requires an app binding.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
- `onNameChange` — Event handlers are not settable props; use component events/actions with an app binding.

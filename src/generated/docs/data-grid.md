# DataGrid

> Editable, virtualized record grid with typed editors, keyboard navigation and optimistic saves.

- Status: **beta**
- Category: Data display
- Import: `import { DataGrid } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/data-grid

Spreadsheet editing for record collections, with typed field editors, optimistic
persistence and fixed-height row windowing. Use for Airtable-style bulk data work;
use DataTable for sorting/reporting lists or a form for a single complex record.
Enter/F2/typing edits; Escape cancels; Enter saves down; Tab saves across. Arrow
keys belong to editors while editing. Ctrl/Cmd+Enter opens the active record.

Localize Kit-owned accessible names, actions and announcements with
`KitProvider messages` (or nested `KitProvider messages`). Existing
label/empty-state props still take precedence. The complete catalog is in
`@revido/kit/docs/localization.md`.

## When to use

- Spreadsheet-style bulk editing of records with application-owned persistence.

## When not to use

- Read-only reports or sortable lists — use DataTable.
- A single record with complex validation — use a form.

## Keyboard

- Arrow keys move the active cell; Enter, F2 or typing starts editing.
- Escape cancels; Enter commits and moves down; Tab/Shift+Tab commit across columns.
- Picker arrows and Enter select options while their popup is open; press Enter again to save.
- Ctrl/Cmd+Enter opens a record. Shift+Enter inserts a newline in long text.
- Focus a resize separator; Left/Right adjusts 10 pixels, Shift adjusts 40.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` (required) | `string` |  | Defines a string value that labels the current element. |
| `columns` (required) | `DataGridColumn<T>[]` |  | The columns: header, cell rendering and editing. |
| `data` (required) | `T[]` |  | Rows shown by the grid; replace them after loading or committing an edit. |
| `onCellCommit` (required) | `(change: DataGridCellCommit) => Promise<void>` |  | Persist an edited cell; return a promise so the grid can show pending and failure states. |
| `columnVisibility` | `Record<string, boolean>` |  | Omitted entries are visible. Controlled when provided. |
| `columnWidths` | `Record<string, number>` |  | Controlled pixel widths; use onColumnWidthsChange to persist them. |
| `disabledReason` | `string` |  | With `isDisabled`, why the grid cannot be used. |
| `emptyState` | `ReactNode` |  | Shown without rows: say how to add or find data. |
| `frozenColumns` | `number` | `0` | Freeze the first N visible data columns (selection remains pinned too). |
| `height` | `number` | `360` | Scroll viewport height in pixels. |
| `isDisabled` | `boolean` | `false` | Turns the grid off. |
| `isReadOnly` | `boolean` | `false` | Cells can be read, not edited. |
| `loading` | `boolean` | `false` | Shows the loading state. |
| `onColumnVisibilityChange` | `((visibility: Record<string, boolean>) => void)` |  | Receive visibility changes; use when column preferences are persisted. |
| `onColumnWidthsChange` | `((widths: Record<string, number>) => void)` |  | Receive resized column widths; use when column sizing is persisted. |
| `onRowOpen` | `((row: T) => void)` |  | Visible record action and Ctrl/Cmd+Enter from an active cell. |
| `onRowSelectionChange` | `((ids: string[]) => void)` |  | Receive selected row IDs; use with selectable grids and app-owned selection. |
| `overscan` | `number` | `5` | Extra mounted rows above and below the viewport. |
| `readOnlyReason` | `string` |  | With `isReadOnly`, why the cells cannot be edited. |
| `rowHeight` | `number` | `44` | Fixed row height for windowing; must fit the compact field. |
| `selectable` | `boolean` | `false` | Enable row selection controls; use when the grid offers bulk actions. |
| `selectedRowIds` | `string[]` |  | Controlled selected row IDs; provide with onRowSelectionChange when the app owns selection. |
| `showColumnControls` | `boolean` | `true` | Include a column visibility toolbar. |
| `virtualize` | `boolean` | `true` | Windowing can be disabled for short tables. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
"use client";

import { DataGrid, EmptyState } from "@revido/kit";
import { useState } from "react";

export function Example() {
  const [rows, setRows] = useState([{ id: "1", name: "Design", hours: 12 }, { id: "2", name: "Build", hours: 30 }]);

  return (
    <DataGrid
      aria-label="Hours"
      data={rows}
      columns={[
        { id: "name", header: "Task", kind: "text", getValue: (row) => row.name },
        { id: "hours", header: "Hours", kind: "number", getValue: (row) => row.hours },
      ]}
      emptyState={<EmptyState density="compact" icon="inbox" title="No tasks yet" description="Add a task to plan hours." />}
      onCellCommit={async ({ rowId, columnId, value }) => setRows(rows.map((row) => (row.id === rowId ? { ...row, [columnId]: value } : row)))}
    />
  );
}
```

## Examples

### All column kinds

Shows all column kinds with DataGrid. Use it for spreadsheet-style bulk editing of records with application-owned persistence.

Usage fragment · Supply the application values shown below.

```tsx
<DataGrid aria-label="Projects" data={rows} columns={columns} frozenColumns={1} selectable onCellCommit={saveCell} onRowOpen={openDrawer} />
```

### Read only and loading

Shows read only and loading with DataGrid. Use it for spreadsheet-style bulk editing of records with application-owned persistence.

Usage fragment · Supply the application values shown below.

```tsx
<DataGrid aria-label="Projects" data={rows} columns={columns} isReadOnly readOnlyReason="This view is locked" onCellCommit={saveCell} />
```

### Rollback and retry

Edit a cell. The first save is rejected; Retry succeeds and retains the attempted value.

Usage fragment · Supply the application values shown below.

```tsx
<DataGrid aria-label="Projects" data={rows} columns={columns} onCellCommit={saveCell} />
```

### Ten thousand records

Shows ten thousand records with DataGrid. Use it for spreadsheet-style bulk editing of records with application-owned persistence.

Usage fragment · Supply the application values shown below.

```tsx
<DataGrid aria-label="Projects" data={tenThousandRows} columns={columns} height={360} virtualize onCellCommit={saveCell} />
```

## Tokens

- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-card` — Cards and panels. (0.75rem)
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))

## Related

- [DataTable](https://kit.revido.co/components/data-table.md)
- [MultiComboBox](https://kit.revido.co/components/multi-combo-box.md)
- [NumberField](https://kit.revido.co/components/number-field.md)
- [DatePicker](https://kit.revido.co/components/date-picker.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `emptyState`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "data": {
      "type": "array",
      "items": {
        "x-kit-unsupported": "Unresolved generic T requires an app binding."
      },
      "description": "Rows shown by the grid; replace them after loading or committing an edit."
    },
    "columns": {
      "type": "array",
      "items": {
        "anyOf": [
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "header": {
                "type": "string"
              },
              "width": {
                "$ref": "#/definitions/shared1"
              },
              "minWidth": {
                "type": "number"
              },
              "maxWidth": {
                "type": "number"
              },
              "isDisabled": {
                "$ref": "#/definitions/shared2"
              },
              "isReadOnly": {
                "$ref": "#/definitions/shared3"
              },
              "disabledReason": {
                "$ref": "#/definitions/shared4"
              },
              "readOnlyReason": {
                "$ref": "#/definitions/shared4"
              },
              "render": {
                "$ref": "#/definitions/shared3"
              },
              "kind": {
                "type": "string",
                "enum": [
                  "text",
                  "longText",
                  "date"
                ]
              },
              "getValue": {
                "$ref": "#/definitions/shared3"
              }
            },
            "required": [
              "id",
              "header",
              "kind",
              "getValue"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "header": {
                "type": "string"
              },
              "width": {
                "$ref": "#/definitions/shared1"
              },
              "minWidth": {
                "type": "number"
              },
              "maxWidth": {
                "type": "number"
              },
              "isDisabled": {
                "$ref": "#/definitions/shared2"
              },
              "isReadOnly": {
                "$ref": "#/definitions/shared3"
              },
              "disabledReason": {
                "$ref": "#/definitions/shared4"
              },
              "readOnlyReason": {
                "$ref": "#/definitions/shared4"
              },
              "render": {
                "$ref": "#/definitions/shared3"
              },
              "kind": {
                "type": "string",
                "enum": [
                  "number",
                  "currency",
                  "percent"
                ]
              },
              "getValue": {
                "$ref": "#/definitions/shared3"
              },
              "currency": {
                "type": "string"
              }
            },
            "required": [
              "id",
              "header",
              "kind",
              "getValue"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "header": {
                "type": "string"
              },
              "width": {
                "$ref": "#/definitions/shared1"
              },
              "minWidth": {
                "type": "number"
              },
              "maxWidth": {
                "type": "number"
              },
              "isDisabled": {
                "$ref": "#/definitions/shared2"
              },
              "isReadOnly": {
                "$ref": "#/definitions/shared3"
              },
              "disabledReason": {
                "$ref": "#/definitions/shared4"
              },
              "readOnlyReason": {
                "$ref": "#/definitions/shared4"
              },
              "render": {
                "$ref": "#/definitions/shared3"
              },
              "kind": {
                "type": "string",
                "const": "checkbox"
              },
              "getValue": {
                "$ref": "#/definitions/shared3"
              }
            },
            "required": [
              "id",
              "header",
              "kind",
              "getValue"
            ],
            "additionalProperties": false
          },
          {
            "allOf": [
              {
                "$ref": "#/definitions/shared5"
              },
              {
                "type": "object",
                "properties": {
                  "kind": {
                    "const": "singleSelect"
                  }
                },
                "additionalProperties": true
              }
            ]
          },
          {
            "allOf": [
              {
                "$ref": "#/definitions/shared5"
              },
              {
                "type": "object",
                "properties": {
                  "kind": {
                    "const": "multiSelect"
                  }
                },
                "additionalProperties": true
              }
            ]
          },
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "header": {
                "type": "string"
              },
              "width": {
                "$ref": "#/definitions/shared1"
              },
              "minWidth": {
                "type": "number"
              },
              "maxWidth": {
                "type": "number"
              },
              "isDisabled": {
                "$ref": "#/definitions/shared2"
              },
              "isReadOnly": {
                "$ref": "#/definitions/shared3"
              },
              "disabledReason": {
                "$ref": "#/definitions/shared4"
              },
              "readOnlyReason": {
                "$ref": "#/definitions/shared4"
              },
              "render": {
                "$ref": "#/definitions/shared3"
              },
              "kind": {
                "type": "string",
                "const": "link"
              },
              "getValue": {
                "$ref": "#/definitions/shared3"
              },
              "loadOptions": {
                "$ref": "#/definitions/shared3"
              }
            },
            "required": [
              "id",
              "header",
              "kind",
              "getValue",
              "loadOptions"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "header": {
                "type": "string"
              },
              "width": {
                "$ref": "#/definitions/shared1"
              },
              "minWidth": {
                "type": "number"
              },
              "maxWidth": {
                "type": "number"
              },
              "isDisabled": {
                "$ref": "#/definitions/shared2"
              },
              "isReadOnly": {
                "$ref": "#/definitions/shared3"
              },
              "disabledReason": {
                "$ref": "#/definitions/shared4"
              },
              "readOnlyReason": {
                "$ref": "#/definitions/shared4"
              },
              "render": {
                "$ref": "#/definitions/shared3"
              },
              "kind": {
                "type": "string",
                "enum": [
                  "readonly",
                  "computed"
                ]
              },
              "getValue": {
                "$ref": "#/definitions/shared3"
              }
            },
            "required": [
              "id",
              "header",
              "kind",
              "getValue"
            ],
            "additionalProperties": false
          }
        ]
      },
      "description": "The columns: header, cell rendering and editing."
    },
    "isReadOnly": {
      "type": "boolean",
      "description": "Cells can be read, not edited.",
      "default": false
    },
    "readOnlyReason": {
      "type": "string",
      "description": "With `isReadOnly`, why the cells cannot be edited."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Turns the grid off.",
      "default": false
    },
    "disabledReason": {
      "type": "string",
      "description": "With `isDisabled`, why the grid cannot be used."
    },
    "columnVisibility": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "boolean"
      },
      "description": "Omitted entries are visible. Controlled when provided."
    },
    "columnWidths": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "number"
      },
      "description": "Controlled pixel widths; use onColumnWidthsChange to persist them."
    },
    "frozenColumns": {
      "type": "number",
      "description": "Freeze the first N visible data columns (selection remains pinned too).",
      "default": 0
    },
    "height": {
      "type": "number",
      "description": "Scroll viewport height in pixels.",
      "default": 360
    },
    "rowHeight": {
      "type": "number",
      "description": "Fixed row height for windowing; must fit the compact field.",
      "default": 44
    },
    "virtualize": {
      "type": "boolean",
      "description": "Windowing can be disabled for short tables.",
      "default": true
    },
    "overscan": {
      "type": "number",
      "description": "Extra mounted rows above and below the viewport.",
      "default": 5
    },
    "selectable": {
      "type": "boolean",
      "description": "Enable row selection controls; use when the grid offers bulk actions.",
      "default": false
    },
    "selectedRowIds": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Controlled selected row IDs; provide with onRowSelectionChange when the app owns selection."
    },
    "loading": {
      "type": "boolean",
      "description": "Shows the loading state.",
      "default": false
    },
    "emptyState": {
      "x-kit": "node",
      "description": "Shown without rows: say how to add or find data."
    },
    "showColumnControls": {
      "type": "boolean",
      "description": "Include a column visibility toolbar.",
      "default": true
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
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
    "data",
    "columns",
    "aria-label"
  ],
  "definitions": {
    "shared1": {
      "type": "number",
      "description": "Initial column width in pixels."
    },
    "shared2": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Per-record restrictions stay navigable and expose the reason to assistive technology."
    },
    "shared3": {
      "x-kit-unsupported": "Function or render prop; needs app code."
    },
    "shared4": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "$ref": "#/definitions/shared3"
        }
      ]
    },
    "shared8": {
      "type": "string",
      "enum": [
        "category-1",
        "category-2",
        "category-3",
        "category-4",
        "category-5",
        "category-6",
        "category-7",
        "category-8",
        "danger",
        "info",
        "neutral",
        "primary",
        "success",
        "warning"
      ]
    },
    "shared7": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "label": {
          "type": "string"
        },
        "tone": {
          "$ref": "#/definitions/shared8"
        },
        "description": {
          "type": "string"
        },
        "keywords": {
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        "isDisabled": {
          "type": "boolean"
        },
        "disabledReason": {
          "type": "string"
        }
      },
      "required": [
        "id",
        "label"
      ],
      "additionalProperties": false
    },
    "shared6": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared7"
      }
    },
    "shared5": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "header": {
          "type": "string"
        },
        "width": {
          "$ref": "#/definitions/shared1"
        },
        "minWidth": {
          "type": "number"
        },
        "maxWidth": {
          "type": "number"
        },
        "isDisabled": {
          "$ref": "#/definitions/shared2"
        },
        "isReadOnly": {
          "$ref": "#/definitions/shared3"
        },
        "disabledReason": {
          "$ref": "#/definitions/shared4"
        },
        "readOnlyReason": {
          "$ref": "#/definitions/shared4"
        },
        "render": {
          "$ref": "#/definitions/shared3"
        },
        "kind": {
          "type": "string"
        },
        "getValue": {
          "$ref": "#/definitions/shared3"
        },
        "options": {
          "$ref": "#/definitions/shared6"
        }
      },
      "required": [
        "id",
        "header",
        "kind",
        "getValue",
        "options"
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
    "name": "onCellCommit",
    "payload": {
      "type": "object",
      "properties": {
        "rowId": {
          "type": "string"
        },
        "columnId": {
          "type": "string"
        },
        "value": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "number"
            },
            {
              "type": "boolean",
              "const": false
            },
            {
              "type": "boolean",
              "const": true
            },
            {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string"
                  },
                  "label": {
                    "type": "string"
                  }
                },
                "required": [
                  "id",
                  "label"
                ],
                "additionalProperties": false
              }
            },
            {
              "type": "null"
            }
          ]
        },
        "previousValue": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "number"
            },
            {
              "type": "boolean",
              "const": false
            },
            {
              "type": "boolean",
              "const": true
            },
            {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string"
                  },
                  "label": {
                    "type": "string"
                  }
                },
                "required": [
                  "id",
                  "label"
                ],
                "additionalProperties": false
              }
            },
            {
              "type": "null"
            }
          ]
        }
      },
      "required": [
        "rowId",
        "columnId",
        "value",
        "previousValue"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onColumnVisibilityChange",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "boolean"
      }
    }
  },
  {
    "name": "onColumnWidthsChange",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "number"
      }
    }
  },
  {
    "name": "onRowSelectionChange",
    "payload": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  },
  {
    "name": "onRowOpen",
    "payload": {
      "x-kit-unsupported": "Unresolved generic T requires an app binding."
    }
  }
]
```

## Candidates

- `data-grid/all-column-kinds` — Shows all column kinds with DataGrid. Use it for spreadsheet-style bulk editing of records with application-owned persistence. (documented: Prop data is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `data[]` — Unresolved generic T requires an app binding.
- `columns[].isDisabled` — Function or render prop; needs app code.
- `columns[].isReadOnly` — Function or render prop; needs app code.
- `columns[].disabledReason` — Function or render prop; needs app code.
- `columns[].readOnlyReason` — Function or render prop; needs app code.
- `columns[].render` — Function or render prop; needs app code.
- `columns[].getValue` — Function or render prop; needs app code.
- `columns[].loadOptions` — Function or render prop; needs app code.
- `onCellCommit` — Event handler; use component events/actions with an app binding.
- `onColumnVisibilityChange` — Event handler; use component events/actions with an app binding.
- `onColumnWidthsChange` — Event handler; use component events/actions with an app binding.
- `onRowSelectionChange` — Event handler; use component events/actions with an app binding.
- `onRowOpen.payload` — Unresolved generic T requires an app binding.
- `onRowOpen` — Event handler; use component events/actions with an app binding.

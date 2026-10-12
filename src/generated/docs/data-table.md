# DataTable

> Keyboard-accessible data grid. Pass data rows with stable id values and columns built with createDataTableColumnHelper; enable selectable and pageSize as needed.

- Status: **stable**
- Category: Data display
- Import: `import { DataTable, createDataTableColumnHelper } from "@revido-llc/kit";`
- Live docs: /design/components/data-table

Data-heavy table: TanStack Table v9 for sorting, pagination and column
defs; React Aria Table for keyboard grid navigation and selection.

Use for admin lists, reports and dense data screens. Work-item lists with
inline property pickers should use `ListView` instead. Provide an
`aria-label` and prefer `createDataTableColumnHelper` for typed columns.

## When to use

- Admin lists, reports and dense tabular data.
- Sortable / paginated / selectable rows of records.

## When not to use

- Work-item lists with inline property pickers — use ListView.
- Workflow columns — use KanbanBoard with KanbanColumn.

## Keyboard

- Arrow keys — move between cells
- Enter / Space — activate the focused cell control
- Tab — leave the grid for the next page control

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` (required) | `string` |  | Accessible name for the table. |
| `columns` (required) | `ColumnDef<{ rowSortingFeature: TableFeature; sortedRowModel: (table: Table<any, any>) => () => RowModel<any, any>; rowPaginationFeature: TableFeature; pagina…` |  | TanStack column defs (prefer `createDataTableColumnHelper`). |
| `data` (required) | `TData[]` |  | Row data. Each row needs a stable `id`. |
| `className` | `string` |  |  |
| `emptyState` | `ReactNode` |  | Empty placeholder when `data` is empty. |
| `firstColumnWidth` | ``${number}rem` \| `var(--${string})`` |  | First data-column width, in rem or a CSS token. Defaults to 14rem when pinned. |
| `itemLabel` | `string` | `"rows"` | Plural noun in the range summary. |
| `onRowSelectionChange` | `((selection: RowSelectionState) => void)` |  | Selection change. |
| `onSortingChange` | `((sorting: SortingState) => void)` |  | Human header-sort changes, using the same literal column IDs. |
| `pageSize` | `number` |  | Page size; omit to show all rows. |
| `pageSizeOptions` | `number[]` |  | Optional page-size picker in the shared Pagination footer. |
| `rowSelection` | `RowSelectionState` |  | Controlled selection (row id → selected). |
| `selectable` | `boolean` | `false` | Enable multi-row checkbox selection (React Aria Table selection). |
| `sorting` | `SortingState` |  | Controlled sorting shared with agent adapters and application toolbars. |
| `stickyFirstColumn` | `boolean` | `false` | Pin the first data column and any selection column during horizontal scroll. |

## Examples

### Literal rows and columns

JSON-safe accessor keys and scalar rows; use a helper for application renderers.

```tsx
<DataTable aria-label="People" data={[{ id: "ada", name: "Ada", role: "Engineer" }, { id: "grace", name: "Grace", role: "Lead" }]} columns={[{ accessorKey: "name", header: "Name", enableSorting: true }, { accessorKey: "role", header: "Role" }]} />
```

### Sortable + paginated

Click a header to sort; page through rows.

```tsx
const helper = createDataTableColumnHelper<Person>();
const columns = helper.columns([
  helper.accessor("name", { header: "Name", enableSorting: true }),
  helper.accessor("role", { header: "Role" }),
]);
<DataTable aria-label="Team" data={people} columns={columns} pageSize={20} />
```

### Selectable

```tsx
<DataTable selectable rowSelection={selection} onRowSelectionChange={setSelection} … />
```

### Frozen first column

Scroll horizontally; names stay visible with a divider only after scrolling.

```tsx
<DataTable aria-label="Team" data={people} columns={columns} pageSize={20} pageSizeOptions={[10, 20, 50]} stickyFirstColumn firstColumnWidth="12rem" itemLabel="people" />
```

## Tokens

- `--muted` — Muted neutral fill for chips and placeholders. (oklch(0.95 0.0029 75) / dark oklch(0.225 0.0059 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `--background-selected` — Selected rows and items. Accent-tinted, translucent. (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--radius-card` — Cards and panels. (0.5rem)
- `h-row`

## Related

- [Pagination](/design/components/pagination.md)
- [ListView](/design/components/list-view.md)
- [Checkbox](/design/components/checkbox.md)
- [Badge](/design/components/badge.md)
- [EmptyState](/design/components/empty-state.md)

## Agent readiness

- Readiness: **agent-actionable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `emptyState`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "data": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "minLength": 1
          }
        },
        "required": [
          "id"
        ],
        "additionalProperties": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "number"
            },
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ]
        }
      }
    },
    "columns": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "properties": {
          "accessorKey": {
            "type": "string",
            "minLength": 1
          },
          "header": {
            "type": "string"
          },
          "id": {
            "type": "string"
          },
          "enableSorting": {
            "type": "boolean"
          }
        },
        "required": [
          "accessorKey",
          "header"
        ],
        "additionalProperties": false
      }
    },
    "selectable": {
      "type": "boolean",
      "description": "Enable multi-row checkbox selection (React Aria Table selection).",
      "default": false
    },
    "rowSelection": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "boolean",
        "const": true
      },
      "description": "Controlled selection (row id → selected)."
    },
    "sorting": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "desc": {
            "type": "boolean"
          },
          "id": {
            "type": "string"
          }
        },
        "required": [
          "desc",
          "id"
        ],
        "additionalProperties": false
      },
      "description": "Controlled sorting shared with agent adapters and application toolbars."
    },
    "pageSize": {
      "type": "number",
      "description": "Page size; omit to show all rows."
    },
    "pageSizeOptions": {
      "type": "array",
      "items": {
        "type": "number"
      },
      "description": "Optional page-size picker in the shared Pagination footer."
    },
    "itemLabel": {
      "type": "string",
      "description": "Plural noun in the range summary.",
      "default": "rows"
    },
    "stickyFirstColumn": {
      "type": "boolean",
      "description": "Pin the first data column and any selection column during horizontal scroll.",
      "default": false
    },
    "firstColumnWidth": {
      "anyOf": [
        {
          "x-kit-unsupported": "`${number}rem` is not a supported JSON type."
        },
        {
          "x-kit-unsupported": "`var(--${string})` is not a supported JSON type."
        }
      ],
      "description": "First data-column width, in rem or a CSS token. Defaults to 14rem when pinned."
    },
    "emptyState": {
      "x-kit": "node",
      "description": "Empty placeholder when `data` is empty."
    },
    "className": {
      "type": "string"
    },
    "aria-label": {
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
  ]
}
```

### Events

```json
[
  {
    "name": "onRowSelectionChange",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "boolean",
        "const": true
      }
    }
  },
  {
    "name": "onSortingChange",
    "payload": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "desc": {
            "type": "boolean"
          },
          "id": {
            "type": "string"
          }
        },
        "required": [
          "desc",
          "id"
        ],
        "additionalProperties": false
      }
    }
  }
]
```

### Agent actions

```json
[
  {
    "name": "dataTable.filter",
    "kind": "view",
    "risk": "low",
    "reversible": true,
    "describe": "Filter visible rows by case-insensitive text; an empty query clears the filter.",
    "args": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string",
          "maxLength": 1000
        }
      },
      "required": [
        "query"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "dataTable.sort",
    "kind": "view",
    "risk": "low",
    "reversible": true,
    "describe": "Sort visible rows by an available sortable column ID.",
    "args": {
      "type": "object",
      "properties": {
        "column": {
          "type": "string",
          "minLength": 1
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
        "column",
        "direction"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "dataTable.select",
    "kind": "view",
    "risk": "low",
    "reversible": true,
    "describe": "Select available row IDs; an empty list clears selection. Selection must be enabled.",
    "args": {
      "type": "object",
      "properties": {
        "ids": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "maxItems": 10000
        }
      },
      "required": [
        "ids"
      ],
      "additionalProperties": false
    }
  }
]
```

Commands validate shape only. The app authorizes and persists them; destructive actions always require a person.

## Candidates

- `data-table/literal-rows-and-columns` — JSON-safe accessor keys and scalar rows; use a helper for application renderers.

## Unsupported props

- `onRowSelectionChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onSortingChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `firstColumnWidth` — `${number}rem` is not a supported JSON type.
- `firstColumnWidth` — `var(--${string})` is not a supported JSON type.

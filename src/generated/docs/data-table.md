# DataTable

> Keyboard-accessible data grid. Pass data rows with stable id values and columns built with createDataTableColumnHelper; enable selectable and pageSize as needed.

- Status: **stable**
- Category: Data display
- Import: `import { DataTable, createDataTableColumnHelper } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/data-table

## When to use

- Admin lists, reports and dense tabular data.
- Sortable / paginated / selectable rows of records.
- Numeric reports: end-align amount columns with columnAlign and pin the totals row with footer + stickyFooter.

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
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `columnAlign` | `Readonly<Partial<Record<string, DataTableAlign>>>` | `"start"` | Alignment per column id. "end" aligns the header (the sort icon leads), cells, loading skeletons and footer cells to the inline end (right in left-to-right pages, left in right-to-left ones) — use it for numbers and amounts. |
| `columnWidths` | `Readonly<Partial<Record<string, DataTableColumnWidth>>>` |  | Fixed or bounded width per column id, so columns do not jump between pages or loads. A bare length ("10rem") fixes the column; `{ minWidth, maxWidth, width }` bounds it. Wider text is truncated with the full value in a tooltip title. Wins over `firstColumnWidth` for the first column. Columns not listed keep sizing to their content. |
| `density` | `"compact" \| "comfortable"` | `"comfortable"` | Height of a row: `comfortable` is 48px, with room for a second line under the title; `compact` is 36px, for many rows of short values. |
| `emptyState` | `ReactNode` |  | Empty placeholder when `data` is empty. |
| `firstColumnWidth` | `` `${number}rem` \| `var(--${string})` `` |  | First data-column width, in rem or a CSS token. Defaults to 14rem when pinned. |
| `footer` | `readonly DataTableFooterCell[]` |  | A totals row in the same grid, aligned to columns. Cell spans must sum to the column count. With `stickyFooter` and `stickyFirstColumn`, the cells over the pinned columns (selection and first data column) stay in place while scrolling horizontally. One cell may span both pinned columns; a cell that spans past them is not pinned and scrolls with the rest of the row. |
| `footerDataAttributes` | `DataTableDataAttributes` |  | Domain metadata on the totals row. |
| `getRowLabel` | `((row: TData) => string)` |  | Readable row name for the selection checkbox ("Select {row}"), such as an invoice number rather than a UUID; blank or omitted uses `id`. The row itself is named by its `title` column: see `narrowColumns`. |
| `hidePagination` | `boolean` | `false` | Omit the built-in footer when the application owns a separate Pagination. |
| `hideSelectionSummary` | `boolean` | `false` | Hides the table's own "n selected" summary in the footer, for when a `BulkActionBar` (or other UI) already shows the count. Selection itself is unchanged. |
| `isRowDisabled` | `((row: TData) => boolean)` |  | Disable interactions on auxiliary data rows such as totals and empty placeholders. |
| `itemLabel` | `string` | `"rows"` | Plural noun in the range summary. |
| `loading` | `boolean` | `false` | Replace data with matching placeholder rows while content loads. |
| `loadingRows` | `number` | `5` | Placeholder row count while loading. |
| `manualPagination` | `boolean` | `false` | Data already contains the current page; do not slice it again. |
| `manualSorting` | `boolean` | `false` | Preserve application/server row order while reporting header sort changes. |
| `maxHeight` | `DataTableMaxHeight` |  | Caps the height of the scroll area so long tables scroll inside it. Pagination stays outside. Turns on `stickyHeader` and `stickyFooter` (when a `footer` exists) unless set to false explicitly. Accepts rem, vh, dvh, a CSS variable or calc(), for example "32rem" or "calc(100dvh - 12rem)". |
| `narrowColumns` | `Readonly<Partial<Record<string, DataTableNarrowPlace>>>` |  | Where a value goes in a stacked row, per column id. By default the first column with a name is the title, and an icon or expand button in a display column before it stays before it. Text follows the title on its own, an "end" aligned number has the name of its column before it. Row actions (a last column without a header, or any display column with an id such as `actions` or `menu`) stand beside the title; buttons with text close the row when there are several, or when a value is at the `end`. Use `end` for the one value people look for, such as an amount. The `title` column also names the row for screen readers, at every width and with either `narrowLayout`. When the first column is a time, a date or a status, name the rows by another one: `narrowColumns={{ client: "title" }}`. |
| `narrowLayout` | `"stack" \| "scroll"` | `` "stack", or "scroll" with `stickyFirstColumn` `` | What happens where the table is narrower than 32rem and has three or more columns, as on a phone. `stack` turns the rows into a list without a frame: the first column is the title, the other values follow in one line, and a menu above sorts them (`narrowColumns` says where each value goes). `scroll` keeps the columns and scrolls sideways, for tables that are read across columns. |
| `onPaginationChange` | `((pagination: PaginationState) => void)` |  | Atomic page/size change; adapt pageIndex + 1 to a one-based URL page. |
| `onRowAction` | `((row: TData) => void)` |  | Activate a record through React Aria pointer/keyboard row actions. |
| `onRowPress` | `((row: TData, event: DataTableRowPressEvent) => void)` |  | Row press with modifier keys and its DOM row. Prefer onRowAction when no event is needed. |
| `onRowSelectionChange` | `((selection: RowSelectionState) => void)` |  | Selection change. |
| `onSortingChange` | `((sorting: SortingState) => void)` |  | Human header-sort changes, using the same literal column IDs. |
| `pageSize` | `number` |  | Page size; omit to show all rows. |
| `pageSizeOptions` | `number[]` |  | Optional page-size picker in the shared Pagination footer. |
| `pagination` | `PaginationState` |  | Controlled TanStack pagination (zero-based pageIndex). Takes precedence over pageSize. |
| `renderGroupHeader` | `((row: TData, previousRow: TData) => ReactNode)` |  | Content before a visible row; return null when it continues the previous group. Spans every column. |
| `renderRowDetails` | `((row: TData) => ReactNode)` |  | Full-width content after a row; return null while collapsed. Expansion state stays with the owner. |
| `rowDataAttributes` | `((row: TData) => DataTableDataAttributes)` |  | Domain metadata (data-testid, data-person, etc.) for real data rows only. |
| `rowSelection` | `RowSelectionState` |  | Controlled selection (row id → selected). |
| `scrollClassName` | `string` |  | Layout classes for the table scroll area. Prefer `maxHeight` for bounding its height. |
| `selectable` | `boolean` | `false` | Enable multi-row checkbox selection (React Aria Table selection). |
| `sorting` | `SortingState` |  | Controlled sorting shared with agent adapters and application toolbars. |
| `stickyBottomRowId` | `string` |  | Pin a designated data row's cells at the bottom of the scroll area (for a total kept as a data row). |
| `stickyFirstColumn` | `boolean` | `false` | Pin the first data column and any selection column during horizontal scroll. |
| `stickyFooter` | `boolean` | `` true when `maxHeight` is set, else false `` | Pin the footer (totals) row at the bottom of the scroll area. Needs a bounded scroll area. |
| `stickyHeader` | `boolean` |  | Pin headers inside the scroll area. Needs a bounded scroll area: set `maxHeight` (which turns this on by default) or a max height via scrollClassName. |
| `striped` | `boolean` | `false` | Compatibility marker for alternating rows; no background tint is applied so every body row stays on one surface. |
| `total` | `number` |  | Total rows across all pages when manualPagination is enabled. |
| `verticalAlign` | `"middle" \| "top"` | `"middle"` | Where the values of a row stand when one of them has several lines. `top` puts the first line of every cell, and the checkbox, on one line; a row of one line looks the same as with `middle`. |

## Examples

### Team members and roles

Point each column at a field with accessorKey when the cells only show plain text.

Usage fragment · Supply the application values shown below.

```tsx
<DataTable
  aria-label="Team members"
  data={[
    { id: "priya", name: "Priya Nair", role: "Product designer" },
    { id: "marco", name: "Marco Silva", role: "Engineer" },
    { id: "lena", name: "Lena Fischer", role: "Project lead" },
  ]}
  columns={[
    { accessorKey: "name", header: "Name", enableSorting: true },
    { accessorKey: "role", header: "Role" },
  ]}
/>
```

### Sortable + paginated

Click a header to sort; page through rows.

Usage fragment · Supply the application values shown below.

```tsx
const helper = createDataTableColumnHelper<Person>();
const columns = helper.columns([
  helper.accessor("name", { header: "Name", enableSorting: true }),
  helper.accessor("role", { header: "Role" }),
]);
<DataTable aria-label="Team" data={people} columns={columns} pageSize={20} />
```

### As a list on a phone

Narrower than 32rem, a table of three or more columns becomes a list: the first column with a name is the title, an icon or expand button before it stays before it, and the other values follow under it. `narrowColumns` says where each value goes: `end` beside the title, `title` for another title, `labelled` with the name of its column, or `hidden`. A column of row actions, with an id such as `actions` or `menu`, stands beside the title. Tables that people compare by column keep their columns with `narrowLayout="scroll"`.

Usage fragment · Supply the application values shown below.

```tsx
<DataTable aria-label="Invoices" data={invoices} columns={columns} columnAlign={{ amount: "end" }}
  narrowColumns={{ amount: "end", status: "end", due: "labelled" }} />
```

### Rows named by another column

The title column is the name of a row for screen readers, at every width. It is the first column with a name; when that is a date, a time or a status, point to the column that says what the row is with `narrowColumns={{ client: "title" }}`.

Usage fragment · Supply the application values shown below.

```tsx
<DataTable aria-label="Sessions" data={sessions} columns={columns} narrowColumns={{ client: "title", status: "end" }} />
```

### Cells with several lines

`verticalAlign="top"` starts every cell on the first line, for rows with a note or an address of several lines. Rows of one line look the same either way.

Usage fragment · Supply the application values shown below.

```tsx
<DataTable aria-label="Visits" data={visits} columns={columns} selectable verticalAlign="top" />
```

### In a card

A Card gives the table its frame and its title. The header, the rows and the pages below reach the edges of the card, in line with the title. Rows are 48px high; `density="compact"` makes them 36px for long reports.

Usage fragment · Supply the application values shown below.

```tsx
<Card>
  <CardHeader>
    <CardTitle><h2>Invoices</h2></CardTitle>
    <CardAction><Button size="sm" variant="outline">Export</Button></CardAction>
  </CardHeader>
  <DataTable aria-label="Invoices" data={invoices} columns={columns} columnAlign={{ amount: "end" }} pageSize={25} density="compact" />
</Card>
```

### Selectable

Shows selectable with DataTable. Use it for admin lists, reports and dense tabular data. Each row checkbox is named "Select {row}"; getRowLabel supplies a readable name (here the email) so a screen reader never announces a technical row id such as a UUID. Without it the row id is used.

Usage fragment · Supply the application values shown below.

```tsx
<DataTable selectable getRowLabel={(person) => person.email} rowSelection={selection} onRowSelectionChange={setSelection} … />
```

### Column widths and external selection count

`columnWidths` keeps columns steady between pages (text past the cap truncates); `hideSelectionSummary` drops the footer's "n selected" when a BulkActionBar already shows the count.

Usage fragment · Supply the application values shown below.

```tsx
<DataTable aria-label="Orders" data={orders} columns={columns} selectable pageSize={25}
  columnWidths={{ reference: "10rem", customer: { minWidth: "8rem", maxWidth: "16rem" } }}
  hideSelectionSummary />
<BulkActionBar count={count} onClear={clear} actions={…} />
```

### Sticky totals, row presses and loading

Names, headers and the totals row stay visible while scrolling; the amount column is end-aligned. Row presses retain modifier keys and the row element. Loading and empty results retain headers.

Usage fragment · Supply the application values shown below.

```tsx
<DataTable aria-label="Entries" data={entries} columns={columns} maxHeight="20rem" stickyFirstColumn hidePagination
  columnAlign={{ amount: "end" }} footer={[{ content: "All entries" }, { content: total }]} stickyFooter
  onRowPress={(row, event) => openRecord(row.id, { trigger: event.currentTarget, newTab: event.metaKey || event.ctrlKey })} />
<DataTable aria-label="Team" data={[]} columns={columns} loading loadingRows={5} />
<DataTable aria-label="Team" data={[]} columns={columns} emptyState={<EmptyState icon={Users} title="No people found" />} />
```

### URL-controlled rows

Manual transforms preserve server results. Update sort/order/page/pageSize in one URL replacement, retaining unrelated parameters. Inspect opens full-width details; group labels and expansion state belong to the app.

Usage fragment · Supply the application values shown below.

```tsx
// searchParams and replaceUrl come from the consuming app's router.
const sorting = [{ id: searchParams.get("sort") ?? "name", desc: searchParams.get("order") === "desc" }];
const pagination = { pageIndex: Number(searchParams.get("page") ?? 1) - 1, pageSize: Number(searchParams.get("pageSize") ?? 25) };
function updateUrl(patch) {
  const next = new URLSearchParams(searchParams);
  for (const [key, value] of Object.entries(patch)) next.set(key, String(value));
  replaceUrl(next.toString());
}
<DataTable aria-label="People" data={serverRows} columns={columns} manualSorting manualPagination total={total}
  sorting={sorting} onSortingChange={(next) => updateUrl({ sort: next[0]?.id ?? "name", order: next[0]?.desc ? "desc" : "asc", page: 1 })}
  pagination={pagination} onPaginationChange={(next) => updateUrl({ page: next.pageIndex + 1, pageSize: next.pageSize })}
  pageSizeOptions={[10, 25, 50]} onRowAction={(row) => openRecord(row.id)}
  renderGroupHeader={(row, previous) => row.group !== previous?.group ? row.groupLabel : null}
  renderRowDetails={(row) => expandedIds.has(row.id) ? <Details record={row} /> : null} />
// Domain metadata and totals: spans match the column count.
// rowDataAttributes={(row) => ({ "data-person": row.personId })}
// footer={[{ content: "All entries", colSpan: 2 }, { content: totals.amount }]}
// footerDataAttributes={{ "data-testid": "reconciliation-total" }}
// Independent row controls: helper.display({ id: "actions", header: "Actions", cell: ({ row }) => <Button onPress={() => inspect(row.original)}>Inspect</Button> })
```

### Links and bold in cells

Model- or user-written cell text with links and bold, rendered safely with InlineRichText.

Usage fragment · Supply the application values shown below.

```tsx
type ProjectRow = { id: string; project: string; health: string; keyRisk: string };
const rows: ProjectRow[] = [
  { id: "d-1", project: "[D-1](https://x.test/dash/deals/D-1)", health: "**on_track**", keyRisk: "~25–28% complete" },
  { id: "d-2", project: "[D-2](https://x.test/dash/deals/D-2)", health: "**at_risk**", keyRisk: "[Review](https://x.test/risks/2) pending" },
  { id: "d-3", project: "[D-3](https://x.test/dash/deals/D-3)", health: "Stable", keyRisk: "1. Core dependency" },
];
const helper = createDataTableColumnHelper<ProjectRow>();
const columns = helper.columns([
  helper.accessor("project", { header: "Project", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
  helper.accessor("health", { header: "Health", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
  helper.accessor("keyRisk", { header: "Key risk", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
]);
<DataTable aria-label="Project health and risks" data={rows} columns={columns} />
```

## Tokens

- `--muted` — Role: quiet inset fill tier, visible on raised cards. Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--background-selected` — Selected rows and items. Accent-tinted, translucent. (oklch(0.548 0.205 269.41 / 12%) / dark oklch(0.548 0.205 269.41 / 22%))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--radius-card` — Cards and panels. (0.75rem)
- `h-row`

## Related

- [Pagination](https://kit.revido.co/components/pagination.md)
- [ListView](https://kit.revido.co/components/list-view.md)
- [Checkbox](https://kit.revido.co/components/checkbox.md)
- [Badge](https://kit.revido.co/components/badge.md)
- [EmptyState](https://kit.revido.co/components/empty-state.md)

## Agent readiness

- Readiness: **agent-actionable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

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
    "manualSorting": {
      "type": "boolean",
      "description": "Preserve application/server row order while reporting header sort changes.",
      "default": false
    },
    "pagination": {
      "type": "object",
      "properties": {
        "pageIndex": {
          "type": "number"
        },
        "pageSize": {
          "type": "number",
          "description": "The number of rows per page. Set to `Infinity` to place all rows on a\nsingle page."
        }
      },
      "required": [
        "pageIndex",
        "pageSize"
      ],
      "additionalProperties": false,
      "description": "Controlled TanStack pagination (zero-based pageIndex). Takes precedence over pageSize."
    },
    "manualPagination": {
      "type": "boolean",
      "description": "Data already contains the current page; do not slice it again.",
      "default": false
    },
    "total": {
      "type": "number",
      "description": "Total rows across all pages when manualPagination is enabled."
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
    "hidePagination": {
      "type": "boolean",
      "description": "Omit the built-in footer when the application owns a separate Pagination.",
      "default": false
    },
    "itemLabel": {
      "type": "string",
      "description": "Plural noun in the range summary.",
      "default": "rows"
    },
    "density": {
      "type": "string",
      "enum": [
        "compact",
        "comfortable"
      ],
      "description": "Height of a row: `comfortable` is 48px, with room for a second line under the title; `compact` is 36px, for many rows of short values.",
      "default": "comfortable"
    },
    "verticalAlign": {
      "type": "string",
      "enum": [
        "middle",
        "top"
      ],
      "description": "Where the values of a row stand when one of them has several lines. `top` puts the first line of every cell, and the\ncheckbox, on one line; a row of one line looks the same as with `middle`.",
      "default": "middle"
    },
    "striped": {
      "type": "boolean",
      "description": "Compatibility marker for alternating rows; no background tint is applied so every body row stays on one surface.",
      "default": false
    },
    "narrowLayout": {
      "type": "string",
      "enum": [
        "stack",
        "scroll"
      ],
      "description": "What happens where the table is narrower than 32rem and has three or more columns, as on a phone. `stack` turns the\nrows into a list without a frame: the first column is the title, the other values follow in one line, and a menu\nabove sorts them (`narrowColumns` says where each value goes). `scroll` keeps the columns and scrolls sideways, for\ntables that are read across columns."
    },
    "narrowColumns": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "string",
        "enum": [
          "title",
          "meta",
          "labelled",
          "end",
          "hidden"
        ]
      },
      "description": "Where a value goes in a stacked row, per column id. By default the first column with a name is the title, and an icon\nor expand button in a display column before it stays before it. Text follows the title on its own, an \"end\" aligned\nnumber has the name of its column before it. Row actions (a last column without a header, or any display column with an\nid such as `actions` or `menu`) stand beside the title; buttons with text close the row when there are several, or\nwhen a value is at the `end`.\nUse `end` for the one value people look for, such as an amount.\n\nThe `title` column also names the row for screen readers, at every width and with either `narrowLayout`. When the\nfirst column is a time, a date or a status, name the rows by another one: `narrowColumns={{ client: \"title\" }}`."
    },
    "stickyFirstColumn": {
      "type": "boolean",
      "description": "Pin the first data column and any selection column during horizontal scroll.",
      "default": false
    },
    "stickyHeader": {
      "type": "boolean",
      "description": "Pin headers inside the scroll area. Needs a bounded scroll area: set `maxHeight` (which turns this on by default) or a max height via scrollClassName."
    },
    "stickyBottomRowId": {
      "type": "string",
      "description": "Pin a designated data row's cells at the bottom of the scroll area (for a total kept as a data row)."
    },
    "stickyFooter": {
      "type": "boolean",
      "description": "Pin the footer (totals) row at the bottom of the scroll area. Needs a bounded scroll area.",
      "default": true
    },
    "columnAlign": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "string",
        "enum": [
          "start",
          "end"
        ]
      },
      "description": "Alignment per column id. \"end\" aligns the header (the sort icon leads), cells, loading skeletons\nand footer cells to the inline end (right in left-to-right pages, left in right-to-left ones) —\nuse it for numbers and amounts.",
      "default": "start"
    },
    "maxHeight": {
      "anyOf": [
        {
          "$ref": "#/definitions/shared1"
        },
        {
          "x-kit-unsupported": "`${number}vh` is not a supported JSON type."
        },
        {
          "x-kit-unsupported": "`${number}dvh` is not a supported JSON type."
        },
        {
          "$ref": "#/definitions/shared2"
        },
        {
          "x-kit-unsupported": "`calc(${string})` is not a supported JSON type."
        }
      ],
      "description": "Caps the height of the scroll area so long tables scroll inside it. Pagination stays outside.\nTurns on `stickyHeader` and `stickyFooter` (when a `footer` exists) unless set to false explicitly.\nAccepts rem, vh, dvh, a CSS variable or calc(), for example \"32rem\" or \"calc(100dvh - 12rem)\"."
    },
    "scrollClassName": {
      "type": "string",
      "description": "Layout classes for the table scroll area. Prefer `maxHeight` for bounding its height."
    },
    "firstColumnWidth": {
      "anyOf": [
        {
          "$ref": "#/definitions/shared1"
        },
        {
          "$ref": "#/definitions/shared2"
        }
      ],
      "description": "First data-column width, in rem or a CSS token. Defaults to 14rem when pinned."
    },
    "columnWidths": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "anyOf": [
          {
            "$ref": "#/definitions/shared1"
          },
          {
            "$ref": "#/definitions/shared2"
          },
          {
            "type": "object",
            "properties": {
              "width": {
                "$ref": "#/definitions/shared3"
              },
              "minWidth": {
                "$ref": "#/definitions/shared3"
              },
              "maxWidth": {
                "$ref": "#/definitions/shared3"
              }
            },
            "additionalProperties": false
          }
        ]
      },
      "description": "Fixed or bounded width per column id, so columns do not jump between pages or loads. A bare\nlength (\"10rem\") fixes the column; `{ minWidth, maxWidth, width }` bounds it. Wider text is\ntruncated with the full value in a tooltip title. Wins over `firstColumnWidth` for the first\ncolumn. Columns not listed keep sizing to their content."
    },
    "hideSelectionSummary": {
      "type": "boolean",
      "description": "Hides the table's own \"n selected\" summary in the footer, for when a `BulkActionBar` (or other\nUI) already shows the count. Selection itself is unchanged.",
      "default": false
    },
    "emptyState": {
      "x-kit": "node",
      "description": "Empty placeholder when `data` is empty."
    },
    "loading": {
      "type": "boolean",
      "description": "Replace data with matching placeholder rows while content loads.",
      "default": false
    },
    "loadingRows": {
      "type": "number",
      "description": "Placeholder row count while loading.",
      "default": 5
    },
    "getRowLabel": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Readable row name for the selection checkbox (\"Select {row}\"), such as an invoice number rather than a UUID; blank or omitted uses `id`. The row itself is named by its `title` column: see `narrowColumns`."
    },
    "isRowDisabled": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Disable interactions on auxiliary data rows such as totals and empty placeholders."
    },
    "renderGroupHeader": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Content before a visible row; return null when it continues the previous group. Spans every column."
    },
    "renderRowDetails": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Full-width content after a row; return null while collapsed. Expansion state stays with the owner."
    },
    "rowDataAttributes": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Domain metadata (data-testid, data-person, etc.) for real data rows only."
    },
    "footer": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "content": {
            "x-kit": "node"
          },
          "colSpan": {
            "type": "number"
          },
          "align": {
            "type": "string",
            "enum": [
              "start",
              "end"
            ]
          }
        },
        "required": [
          "content"
        ],
        "additionalProperties": false
      },
      "description": "A totals row in the same grid, aligned to columns. Cell spans must sum to the column count.\nWith `stickyFooter` and `stickyFirstColumn`, the cells over the pinned columns (selection and first\ndata column) stay in place while scrolling horizontally. One cell may span both pinned columns;\na cell that spans past them is not pinned and scrolls with the rest of the row."
    },
    "footerDataAttributes": {
      "x-kit-unsupported": "DataTableDataAttributes has no expressible JSON fields.",
      "description": "Domain metadata on the totals row."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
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
  ],
  "definitions": {
    "shared1": {
      "x-kit-unsupported": "`${number}rem` is not a supported JSON type."
    },
    "shared2": {
      "x-kit-unsupported": "`var(--${string})` is not a supported JSON type."
    },
    "shared3": {
      "anyOf": [
        {
          "$ref": "#/definitions/shared1"
        },
        {
          "$ref": "#/definitions/shared2"
        }
      ]
    }
  }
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
  },
  {
    "name": "onPaginationChange",
    "payload": {
      "type": "object",
      "properties": {
        "pageIndex": {
          "type": "number"
        },
        "pageSize": {
          "type": "number",
          "description": "The number of rows per page. Set to `Infinity` to place all rows on a\nsingle page."
        }
      },
      "required": [
        "pageIndex",
        "pageSize"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onRowAction",
    "payload": {
      "x-kit-unsupported": "Unresolved generic TData requires an app binding."
    }
  },
  {
    "name": "onRowPress",
    "payload": {
      "type": "object",
      "properties": {
        "row": {
          "x-kit-unsupported": "Unresolved generic TData requires an app binding."
        },
        "event": {
          "type": "object",
          "properties": {
            "currentTarget": {
              "x-kit-unsupported": "HTMLTableRowElement is a runtime object, not a JSON object."
            },
            "type": {
              "type": "string",
              "enum": [
                "pressstart",
                "pressend",
                "pressup",
                "press"
              ],
              "description": "The type of press event being fired."
            },
            "pointerType": {
              "type": "string",
              "enum": [
                "mouse",
                "pen",
                "touch",
                "keyboard",
                "virtual"
              ],
              "description": "The pointer type that triggered the press event."
            },
            "target": {
              "x-kit-unsupported": "Element is a runtime object, not a JSON object.",
              "description": "The target element of the press event."
            },
            "shiftKey": {
              "type": "boolean",
              "description": "Whether the shift keyboard modifier was held during the press event."
            },
            "ctrlKey": {
              "type": "boolean",
              "description": "Whether the ctrl keyboard modifier was held during the press event."
            },
            "metaKey": {
              "type": "boolean",
              "description": "Whether the meta keyboard modifier was held during the press event."
            },
            "altKey": {
              "type": "boolean",
              "description": "Whether the alt keyboard modifier was held during the press event."
            },
            "x": {
              "type": "number",
              "description": "X position relative to the target."
            },
            "y": {
              "type": "number",
              "description": "Y position relative to the target."
            },
            "continuePropagation": {
              "x-kit-unsupported": "Function or render prop; needs app code.",
              "description": "By default, press events stop propagation to parent elements.\nIn cases where a handler decides not to handle a specific event,\nit can call `continuePropagation()` to allow a parent to handle it."
            }
          },
          "required": [
            "currentTarget",
            "type",
            "pointerType",
            "target",
            "shiftKey",
            "ctrlKey",
            "metaKey",
            "altKey",
            "x",
            "y",
            "continuePropagation"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "row",
        "event"
      ],
      "additionalProperties": false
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

- `data-table/team-members-and-roles` — Point each column at a field with accessorKey when the cells only show plain text.
- `data-table/rows-named-by-another-column` — The title column is the name of a row for screen readers, at every width. It is the first column with a name; when that is a date, a time or a status, point to the column that says what the row is with `narrowColumns={{ client: "title" }}`.

## Unsupported props

- `onRowSelectionChange` — Event handler; use component events/actions with an app binding.
- `onSortingChange` — Event handler; use component events/actions with an app binding.
- `onPaginationChange` — Event handler; use component events/actions with an app binding.
- `maxHeight` — `${number}rem` is not a supported JSON type.
- `maxHeight` — `${number}vh` is not a supported JSON type.
- `maxHeight` — `${number}dvh` is not a supported JSON type.
- `maxHeight` — `var(--${string})` is not a supported JSON type.
- `maxHeight` — `calc(${string})` is not a supported JSON type.
- `firstColumnWidth` — `${number}rem` is not a supported JSON type.
- `firstColumnWidth` — `var(--${string})` is not a supported JSON type.
- `columnWidths.*` — `${number}rem` is not a supported JSON type.
- `columnWidths.*` — `var(--${string})` is not a supported JSON type.
- `columnWidths.*.width` — `${number}rem` is not a supported JSON type.
- `columnWidths.*.width` — `var(--${string})` is not a supported JSON type.
- `columnWidths.*.minWidth` — `${number}rem` is not a supported JSON type.
- `columnWidths.*.minWidth` — `var(--${string})` is not a supported JSON type.
- `columnWidths.*.maxWidth` — `${number}rem` is not a supported JSON type.
- `columnWidths.*.maxWidth` — `var(--${string})` is not a supported JSON type.
- `onRowAction.payload` — Unresolved generic TData requires an app binding.
- `onRowAction` — Event handler; use component events/actions with an app binding.
- `onRowPress.row` — Unresolved generic TData requires an app binding.
- `onRowPress.event.currentTarget` — HTMLTableRowElement is a runtime object, not a JSON object.
- `onRowPress.event.target` — Element is a runtime object, not a JSON object.
- `onRowPress.event.key` — DOM escape hatch or mounted reference; not settable.
- `onRowPress.event.continuePropagation` — Function or render prop; needs app code.
- `onRowPress` — Event handler; use component events/actions with an app binding.
- `getRowLabel` — Function or render prop; needs app code.
- `isRowDisabled` — Function or render prop; needs app code.
- `renderGroupHeader` — Function or render prop; needs app code.
- `renderRowDetails` — Function or render prop; needs app code.
- `rowDataAttributes` — Function or render prop; needs app code.
- `footerDataAttributes` — DataTableDataAttributes has no expressible JSON fields.

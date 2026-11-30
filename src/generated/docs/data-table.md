# DataTable

> Keyboard-accessible data grid. Pass data rows with stable id values and columns built with createDataTableColumnHelper; enable selectable and pageSize as needed.

- Status: **stable**
- Category: Data display
- Import: `import { DataTable, createDataTableColumnHelper } from "@revido/kit";`
- Live docs: /design/components/data-table

## When to use

- Admin lists, reports and dense tabular data.
- Sortable / paginated / selectable rows of records.
- Numeric reports: end-align amount columns with columnAlign and pin the totals row with footer + stickyFooter.
- Business lists (invoices, clients, projects): the helper presets money, number, date, identifier, stack, status and actions keep numbers, dates and status on one line, truncate names and give rows icon actions; appearance="elevated" makes the table one calm raised object.
- Lists that reload (paging, filters): pass loading with the last known total and give columns a `meta: { width }` (a size-scale step such as "size-step-32" or a fraction such as "1/4"; the table switches to a fixed layout), so the skeleton keeps the loaded column widths, footer and pagination and nothing jumps when the data arrives.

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
| `appearance` | `"default" \| "elevated"` | `"default"` | `elevated`: one raised object with a quiet header, hairline rows, selection accent and hover-revealed actions. |
| `className` | `string` |  | Placement only (width, position, flex/grid); use props for colour, type, spacing, size and shape. |
| `columnAlign` | `Readonly<Partial<Record<string, DataTableAlign>>>` | `"start"` | Alignment per column id. "end" aligns the header (the sort icon leads), cells, loading skeletons and footer cells to the inline end (right in left-to-right pages, left in right-to-left ones) — use it for numbers and amounts. |
| `columnHideBelow` | `Readonly<Partial<Record<string, DataTableBreakpoint>>>` |  | Phone mode per column id (columns made with `priority` or `meta.hideBelow` need no entry here): leave the column out of the grid (header, cells, loading skeletons) while the viewport is narrower than the breakpoint, e.g. `{ carrier: "sm", createdAt: "md" }`. Keep the first column and the record's name visible. Footer cells are clamped to the visible columns. Before hydration (server render) the viewport is treated as narrow, so hidden-below columns appear after mount. |
| `density` | `"compact" \| "comfortable"` | `` "compact" ("comfortable" with `appearance="elevated"`) `` | Add room for multi-line data and embedded meters. |
| `emptyState` | `ReactNode` |  | Empty placeholder when `data` is empty. |
| `firstColumnWidth` | `` `${number}rem` \| `var(--${string})` `` |  | First data-column width, in rem or a CSS token. Defaults to 14rem when pinned. |
| `footer` | `readonly DataTableFooterCell[]` |  | A totals row in the same grid, aligned to columns. Cell spans must sum to the column count. With `stickyFooter` and `stickyFirstColumn`, the cells over the pinned columns (selection and first data column) stay in place while scrolling horizontally. One cell may span both pinned columns; a cell that spans past them is not pinned and scrolls with the rest of the row. |
| `footerDataAttributes` | `DataTableDataAttributes` |  | Domain metadata on the totals row. |
| `height` | `DataTableMaxHeight` |  | Fixed scroll-area height; like `maxHeight`, turns on `stickyHeader` and `stickyFooter`. |
| `hidePagination` | `boolean` | `false` | Omit the built-in footer when the application owns a separate Pagination. |
| `isRowDisabled` | `((row: TData) => boolean)` |  | Disable interactions on auxiliary data rows such as totals and empty placeholders. |
| `itemLabel` | `string` | `"rows"` | Plural noun in the range summary. |
| `loading` | `boolean` | `false` | Replace data with matching placeholder rows while content loads. The skeleton cells follow the loaded table's column widths (`firstColumnWidth`, column `meta.width` / `meta.minWidth`, `columnHideBelow`); the `footer` row (as skeletons) and the pagination stay rendered, inert, so nothing jumps when the data arrives. Keep passing the last known `total` while loading so the page controls keep their size. |
| `loadingRows` | `number` | `5` | Placeholder row count while loading. |
| `manualPagination` | `boolean` | `false` | Data already contains the current page; do not slice it again. |
| `manualSorting` | `boolean` | `false` | Preserve application/server row order while reporting header sort changes. |
| `maxHeight` | `DataTableMaxHeight` |  | Caps the height of the scroll area so long tables scroll inside it. Pagination stays outside. Turns on `stickyHeader` and `stickyFooter` (when a `footer` exists) unless set to false explicitly. Accepts rem, vh, dvh, a CSS variable or calc(), for example "32rem" or "calc(100dvh - 12rem)". |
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
| `stickyHeader` | `boolean \| "page"` | `` false (true with `maxHeight`, `height` or elevated) `` | Pin the header: `true` in the table's own scroll area (`maxHeight`/`height`), `"page"` to the page at `stickyOffset` (the table then clips sideways). |
| `stickyOffset` | `` `${number}rem` \| `var(--${string})` `` |  | Top offset of a `stickyHeader="page"` header, e.g. `var(--header-height)`. |
| `striped` | `boolean` | `false` | Compatibility marker for alternating rows; no background tint is applied so every body row stays on the page surface. |
| `total` | `number` |  | Total rows across all pages when manualPagination is enabled. |

## Examples

### Business columns

Presets for the columns apps keep hand-rolling: identifier, stack (primary line, quiet second line, optional avatar), status, date, money and a row-actions cell. Numbers, dates, money, status and actions never wrap; the stack truncates with a title; low-priority columns leave the grid as the viewport narrows (priority 2, 3 or 4 = below sm, md or lg; or hideBelow), through the same mechanism as columnHideBelow.

Usage fragment · Supply the application values shown below.

```tsx
const helper = createDataTableColumnHelper<Invoice>();
const columns = helper.columns([
  helper.identifier("number", { header: "Number", enableSorting: true }),
  helper.stack("client", { header: "Client", avatar: "company", secondary: (row) => row.project }),
  helper.status("status", { header: "Status", tone: { paid: "success", sent: "primary", overdue: "danger", draft: "neutral" }, label: { paid: "Paid", sent: "Sent", overdue: "Overdue", draft: "Draft" } }),
  helper.date("issued", { header: "Issued", priority: 4 }),   // leaves the grid below lg (1024px)
  helper.date("due", { header: "Due", priority: 3 }),         // leaves below md (768px)
  helper.money("total", { header: "Total", currency: (row) => row.currency, minorUnits: true }),
  helper.actions({
    actions: (row) => [{ id: "download", label: `Download ${row.number}`, icon: Download, onPress: () => download(row) }],
    menu: (row) => [{ id: "void", label: `Void ${row.number}`, tone: "danger", onPress: () => voidInvoice(row) }],
  }),
]);
<DataTable aria-label="Invoices" data={invoices} columns={columns} appearance="elevated" hidePagination />
```

### Sticky header and pinned columns

A wide invoices table of 300 rows in its own scroll area (height): the header stays pinned with an elevation that appears only once the body scrolls under it; Number is pinned to the start and Actions to the end, with an edge shadow only while content is scrolled under them. Pinned columns stack with measured offsets and mirror in right-to-left pages; hidden columns take no part. What works with what: height/maxHeight with the pinned header, pinned columns (meta.pin or the preset pin option), the selection column (pins with them), the footer (pins below, its cells over pinned columns pin too), columnHideBelow and priority (hidden columns leave the offsets), appearance elevated and density: all together. stickyFirstColumn still works; do not combine it with meta.pin on another column. stickyHeader="page" clips sideways, so a wide table with pinned columns uses height instead.

Usage fragment · Supply the application values shown below.

```tsx
const helper = createDataTableColumnHelper<Invoice>();
const columns = helper.columns([
  helper.identifier("number", { header: "Number", pin: "start" }),   // meta.pin
  // …ten more columns…
  helper.money("total", { header: "Total", currency: "EUR" }),
  helper.actions({ pin: "end", actions: (row) => [{ id: "download", label: `Download ${row.number}`, icon: Download }] }),
]);
// height (or maxHeight) gives the table its own scroll area; the header pins (default with height, maxHeight or appearance="elevated").
<DataTable aria-label="Invoices" appearance="elevated" data={invoices} columns={columns} height="calc(100dvh - 14rem)" selectable />
```

### Drawer lines table

A long Lines table inside a drawer: the body scrolls under the pinned header and the totals row stays pinned below (maxHeight with footer).

Usage fragment · Supply the application values shown below.

```tsx
<DataTable aria-label="Lines" appearance="elevated" data={lines} columns={columns} maxHeight="calc(100dvh - 20rem)" hidePagination
  footer={[{ content: "Total", colSpan: 2 }, { content: formatMoney(total) }]} />   // header and footer pin; stickyHeader and stickyFooter are on by default with maxHeight
```

### Header pinned to the page

stickyHeader="page" pins the header to the page (or the closest scrolling ancestor) at stickyOffset, for a table that fits sideways; the offset clears a sticky page bar. A wide table with pinned columns scrolls in its own area instead (height).

Usage fragment · Supply the application values shown below.

```tsx
<DataTable aria-label="Invoices" data={rows} columns={columns} stickyHeader="page" stickyOffset="var(--header-height)" />   // fits sideways; sticks below the page bar
```

### Elevated appearance

appearance="elevated" makes the table one raised object: quiet header, hairline rows, soft hover, accent on the selected row, actions that appear on hover and focus. Compare with the default look.

Usage fragment · Supply the application values shown below.

```tsx
<DataTable aria-label="Invoices" appearance="elevated" density="comfortable" data={invoices} columns={columns} selectable />
// density="compact" tightens the rows; the default look is unchanged without appearance.
```

### Literal rows and columns

JSON-safe accessor keys and scalar rows; use a helper for application renderers.

Usage fragment · Supply the application values shown below.

```tsx
<DataTable aria-label="People" data={[{ id: "ada", name: "Ada", role: "Engineer" }, { id: "grace", name: "Grace", role: "Lead" }]} columns={[{ accessorKey: "name", header: "Name", enableSorting: true }, { accessorKey: "role", header: "Role" }]} />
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

### Phone columns

`columnHideBelow` leaves secondary columns out on narrow viewports (header, cells and skeletons), so apps do not swap column arrays by hand. Resize the viewport to see Email and Project leave below md and Location below lg.

Usage fragment · Supply the application values shown below.

```tsx
<DataTable aria-label="Team" data={people} columns={columns}
  columnHideBelow={{ email: "md", project: "md", location: "lg" }} />
```

### Selectable

Shows selectable with DataTable. Use it for admin lists, reports and dense tabular data.

Usage fragment · Supply the application values shown below.

```tsx
<DataTable selectable rowSelection={selection} onRowSelectionChange={setSelection} … />
```

### Sticky totals, row presses and loading

Names, headers and the totals row stay visible while scrolling; the amount column is end-aligned. Row presses retain modifier keys and the row element. Loading and empty results retain headers; while loading, the footer row (as skeletons) and the pagination stay in place, inert, and skeleton cells follow firstColumnWidth, column meta.width / meta.minWidth and columnHideBelow.

Usage fragment · Supply the application values shown below.

```tsx
<DataTable aria-label="Entries" data={entries} columns={columns} maxHeight="20rem" stickyFirstColumn hidePagination
  columnAlign={{ amount: "end" }} footer={[{ content: "All entries" }, { content: total }]} stickyFooter
  onRowPress={(row, event) => openRecord(row.id, { trigger: event.currentTarget, newTab: event.metaKey || event.ctrlKey })} />
<DataTable aria-label="Team" data={previousPage} columns={columns} manualPagination total={total} loading={isFetching} loadingRows={5} />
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
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 4.5%) / dark oklch(1 0 75 / 6%))
- `--background-selected` — Selected rows and items. Accent-tinted, translucent. (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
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
    "appearance": {
      "type": "string",
      "enum": [
        "default",
        "elevated"
      ],
      "description": "`elevated`: one raised object with a quiet header, hairline rows, selection accent and hover-revealed actions.",
      "default": "default"
    },
    "density": {
      "type": "string",
      "enum": [
        "compact",
        "comfortable"
      ],
      "description": "Add room for multi-line data and embedded meters."
    },
    "striped": {
      "type": "boolean",
      "description": "Compatibility marker for alternating rows; no background tint is applied so every body row stays on the page surface.",
      "default": false
    },
    "stickyFirstColumn": {
      "type": "boolean",
      "description": "Pin the first data column and any selection column during horizontal scroll.",
      "default": false
    },
    "stickyHeader": {
      "anyOf": [
        {
          "type": "boolean",
          "const": false
        },
        {
          "type": "boolean",
          "const": true
        },
        {
          "type": "string",
          "const": "page"
        }
      ],
      "description": "Pin the header: `true` in the table's own scroll area (`maxHeight`/`height`), `\"page\"` to the page at `stickyOffset` (the table then clips sideways)."
    },
    "stickyOffset": {
      "anyOf": [
        {
          "$ref": "#/definitions/shared1"
        },
        {
          "$ref": "#/definitions/shared2"
        }
      ],
      "description": "Top offset of a `stickyHeader=\"page\"` header, e.g. `var(--header-height)`."
    },
    "height": {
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
      "description": "Fixed scroll-area height; like `maxHeight`, turns on `stickyHeader` and `stickyFooter`."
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
    "columnHideBelow": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "string",
        "enum": [
          "sm",
          "md",
          "lg"
        ]
      },
      "description": "Phone mode per column id (columns made with `priority` or `meta.hideBelow` need no entry here): leave the column out of the grid (header, cells, loading\nskeletons) while the viewport is narrower than the breakpoint, e.g.\n`{ carrier: \"sm\", createdAt: \"md\" }`. Keep the first column and the record's name visible.\nFooter cells are clamped to the visible columns. Before hydration (server render) the\nviewport is treated as narrow, so hidden-below columns appear after mount."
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
    "emptyState": {
      "x-kit": "node",
      "description": "Empty placeholder when `data` is empty."
    },
    "loading": {
      "type": "boolean",
      "description": "Replace data with matching placeholder rows while content loads. The skeleton cells follow the\nloaded table's column widths (`firstColumnWidth`, column `meta.width` / `meta.minWidth`, `columnHideBelow`); the `footer`\nrow (as skeletons) and the pagination stay rendered, inert, so nothing jumps when the data arrives.\nKeep passing the last known `total` while loading so the page controls keep their size.",
      "default": false
    },
    "loadingRows": {
      "type": "number",
      "description": "Placeholder row count while loading.",
      "default": 5
    },
    "isRowDisabled": {
      "x-kit-unsupported": "Function/render prop: needs application code.",
      "description": "Disable interactions on auxiliary data rows such as totals and empty placeholders."
    },
    "renderGroupHeader": {
      "x-kit-unsupported": "Function/render prop: needs application code.",
      "description": "Content before a visible row; return null when it continues the previous group. Spans every column."
    },
    "renderRowDetails": {
      "x-kit-unsupported": "Function/render prop: needs application code.",
      "description": "Full-width content after a row; return null while collapsed. Expansion state stays with the owner."
    },
    "rowDataAttributes": {
      "x-kit-unsupported": "Function/render prop: needs application code.",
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
      "description": "Placement only (width, position, flex/grid); use props for colour, type, spacing, size and shape."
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
              "x-kit-unsupported": "Function/render prop: needs application code.",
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

- `data-table/literal-rows-and-columns` — JSON-safe accessor keys and scalar rows; use a helper for application renderers.

## Unsupported props

- `onRowSelectionChange` — Event handlers are not settable; use component events/actions.
- `onSortingChange` — Event handlers are not settable; use component events/actions.
- `onPaginationChange` — Event handlers are not settable; use component events/actions.
- `stickyOffset` — `${number}rem` is not a supported JSON type.
- `stickyOffset` — `var(--${string})` is not a supported JSON type.
- `height` — `${number}rem` is not a supported JSON type.
- `height` — `${number}vh` is not a supported JSON type.
- `height` — `${number}dvh` is not a supported JSON type.
- `height` — `var(--${string})` is not a supported JSON type.
- `height` — `calc(${string})` is not a supported JSON type.
- `maxHeight` — `${number}rem` is not a supported JSON type.
- `maxHeight` — `${number}vh` is not a supported JSON type.
- `maxHeight` — `${number}dvh` is not a supported JSON type.
- `maxHeight` — `var(--${string})` is not a supported JSON type.
- `maxHeight` — `calc(${string})` is not a supported JSON type.
- `firstColumnWidth` — `${number}rem` is not a supported JSON type.
- `firstColumnWidth` — `var(--${string})` is not a supported JSON type.
- `onRowAction.payload` — Unresolved generic TData requires an app binding.
- `onRowAction` — Event handlers are not settable; use component events/actions.
- `onRowPress.row` — Unresolved generic TData requires an app binding.
- `onRowPress.event.currentTarget` — HTMLTableRowElement is a runtime object, not a JSON object.
- `onRowPress.event.target` — Element is a runtime object, not a JSON object.
- `onRowPress.event.key` — DOM escape hatches and refs are not settable.
- `onRowPress.event.continuePropagation` — Function/render prop: needs application code.
- `onRowPress` — Event handlers are not settable; use component events/actions.
- `isRowDisabled` — Function/render prop: needs application code.
- `renderGroupHeader` — Function/render prop: needs application code.
- `renderRowDetails` — Function/render prop: needs application code.
- `rowDataAttributes` — Function/render prop: needs application code.
- `footerDataAttributes` — DataTableDataAttributes has no expressible JSON fields.

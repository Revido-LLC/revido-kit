# DataTable

> Data-heavy table — TanStack Table v9 logic with a React Aria keyboard grid.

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
- Kanban boards — use the app's Kanban patterns.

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
| `pageSize` | `number` |  | Page size; omit to show all rows. |
| `pageSizeOptions` | `number[]` |  | Optional page-size picker in the shared Pagination footer. |
| `rowSelection` | `RowSelectionState` |  | Controlled selection (row id → selected). |
| `selectable` | `boolean` | `false` | Enable multi-row checkbox selection (React Aria Table selection). |
| `stickyFirstColumn` | `boolean` | `false` | Pin the first data column and any selection column during horizontal scroll. |

## Examples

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

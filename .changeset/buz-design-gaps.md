---
"@revido/kit": minor
---

Close generic gaps found in a product design review:

- `StepIndicator` (new, beta): horizontal wizard progress with done / current / next steps. In a container narrower than 32rem only the current step keeps its label, with a "Step 2 of 4" caption. `onStepPress` makes done steps pressable to go back. New message key: `Step {current} of {total}`.
- `PageHeader` `isLoading` (and `PageTitle` `isLoading`): the `PageBar` title (or the standalone h1) shows a title skeleton, announced as loading, while the page's data loads. Count, accessory and description wait for the data.
- `PageHeader` `description` now shows inside a `PageProvider` + `PageBar` shell too: it renders as the first line of the page body (`data-slot="page-description"`), right under the bar title, at every width. Before, it was dropped inside the shell. Only the active (innermost) header shows its description.
- `ComboBox` `appearance="search"`: a lookup (address or record search) with a leading search icon and no chevron button. Default `appearance="select"` is unchanged.
- `SidebarGroup`: the heading now sits 6px above its items (was 18px); the rail keeps 12px around its rule.
- `DatePicker` / `DateRangePicker`: segments have no inline padding, so separators sit tight against the digits (`dd-mm-jjjj`, not `dd - mm - jjjj`).
- `DataTable` `columnHideBelow` (per column id, `"sm" | "md" | "lg"`): leaves a column out of the grid below that viewport width (header, cells, loading skeletons); footer spans are clamped to the visible columns. Apps no longer swap column arrays for phones. New type `DataTableBreakpoint`.
- Fields: while a field is invalid its error now replaces the description instead of stacking under it (every Kit field using the shared field help, and `TextField`). `TextField` `descriptionWhenInvalid="show"` keeps both rows.
- `AuthSplitLayout` (new, beta): branded split sign-in frame. A brand panel (`brand`, `tagline`, `brandFooter`) on the primary colour sits beside the form side (`title`, `description`, `children`, `footer`, `notice`). On wide screens the panel is as high as the viewport and its content stays in view while the page scrolls; on phones it becomes a top band with the logo and `utilities` (language switch). `brandTone="muted"` while the brand is unknown; `width="reading"` for long text.
- `formatAddressLines` `cityCase` (`"postal" | "asEntered"`, default `"postal"`): `asEntered` keeps the city as typed ("3511 AB Utrecht") instead of postal capitals; other upper-case parts are unchanged. New type `AddressLinesOptions` (extends `AddressFormatOptions`).
- `DataTable` while `loading`: the `footer` row stays rendered (its cells as skeletons) and the pagination stays rendered, inert, so the frame no longer jumps when the data arrives (keep passing the last known `total`). Skeleton cells now use the same sizing as the loaded cells (selection width, `firstColumnWidth`, column widths, `columnHideBelow`).
- `DataTable` column widths from the column def: `meta: { width, minWidth }`, typed as a Kit size-scale step (`"size-step-32"`) or a fraction of the table (`"1/4"`), never raw px. When any column sets `width` the table uses a fixed layout, so column positions hold across pages, sorting and the loading skeleton. `minWidth` applies in auto layout. New types `DataTableColumnMeta`, `DataTableColumnWidth`, `DataTableSizeStep` (TanStack `ColumnMeta` is augmented).

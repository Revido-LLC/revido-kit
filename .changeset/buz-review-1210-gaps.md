---
"@revido/kit": minor
---

Close four gaps from the BUZ design review. `Steps` now shows the current step's label in full at narrow widths (the other steps shrink to numbers) instead of truncating it. `ListRowGroup` takes `divided` so its heading uses the same 24px inset as the rows of a `divided` `ListView` and the `CardHeader`. `DataTable` takes `columnWidths` (a fixed width or `{ width, minWidth, maxWidth }` per column id, truncating text past the cap) so columns do not jump between pages, and `hideSelectionSummary` to hide the footer's "n selected" when a `BulkActionBar` already shows the count. Defaults are unchanged.

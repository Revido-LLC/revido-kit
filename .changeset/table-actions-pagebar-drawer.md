---
"@revido/kit": minor
---

Actions, tables, page bar and drawers.

**Behaviour change (read first).** Pressing outside a right-side record drawer now closes it: `Peek` and `RecordDrawer` (and a non-modal `Sheet`, whose `isDismissable` now defaults to true) dismiss on an outside mouse or touch press, as well as on Escape. Presses inside a menu, select, popover, tooltip, toast or dialog the drawer opened, a press that ends a drag or text selection, and a press on a control marked `data-peek-switch` (Kit `DataTable` rows with a row action carry it, so a row press switches the open record without closing and reopening) are not outside. While a select or menu of the drawer is open, the press belongs to it and the drawer stays. Apps with unsaved forms must pass `dismissOnOutsidePress={false}` or guard with `onInteractOutside={(event) => { if (dirty) event.preventDefault(); }}`; `RecordDrawer` with `useRecordEdits` already asks "Discard changes?" through its leave guard.

- `ActionRow` (new): the one place a group of action buttons is laid out: end-aligned, wrapping, the primary action last (direct Buttons are reordered and a development warning names a wrong source order), an optional `helper` at the start, and a full-width stack below 20rem of container width (`stack="never"` opts out). `CardFooter` and `DialogFooter` (so `SheetFooter`, `PeekFooter` and `AlertDialog`) are action rows; both gain `helper`.
- `DataTable` business columns: `createDataTableColumnHelper` gains `money`, `number`, `date`, `identifier`, `stack`, `status` and `actions` presets that align, keep from wrapping and size their column. `meta.priority` (2/3/4) or a preset's `hideBelow` leaves the grid below `sm`/`md`/`lg` through the existing `columnHideBelow` mechanism; footer spans clamp as before. The `actions` preset renders end-aligned icon buttons with tooltips and an overflow menu. New message key `Actions`.
- `DataTable` `appearance="elevated"` (default `"default"`, unchanged) with `density`: one raised object (radius, border, soft shadow), a quiet tertiary header over a hairline, hairline row dividers only, soft hover and an inside focus ring, a start-edge accent and tint on selected rows, row actions that fade in on hover and focus (always visible on touch), a sticky header that becomes a blurred surface once scrolled, matching loading skeletons and a refined empty state.
- `PageBar` is one row at every width: the title truncates with its count beside it (the count no longer drops below the title on narrow bars), leading and trailing controls never shrink, and `PageBarItem` (`priority="always" | "high" | "low"`, a container query on the bar) drops optional controls instead of wrapping. The old per-app className overrides are no longer needed and still work. New `PageBar` `search` slot.
- `SearchTrigger` (new): the global search button as an icon-only circle (exactly `Button size="icon-sm"`) that grows into a field-shaped button with a label and shortcut hint from a container width (`expandFrom`, `width`).
- `Button`: a button whose only content is a named icon is centred and squared whatever width or `justify-*` is forced on it, and warns in development unless it uses an `icon-*` size.
- `ViewToolbar`: the search field takes the free width on narrow rows.

Recommended for the next major: make `appearance="elevated"` the DataTable default.

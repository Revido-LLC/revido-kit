---
"@revido/kit": minor
---

`PageBar` takes `titleSize="large"`: the page title and the ancestor trail before it ("Settings > My details") are set in the page-title size as one line, instead of a small grey trail next to a large title. `Breadcrumbs` gets the same `size="large"` option. The default is unchanged.

`ListView` takes `onReorder(keys, target, position)` for sortable lists. Every row can be dragged from anywhere on it (mouse, or long press on touch so the list still scrolls; links, buttons and inputs inside the row never start a drag), and shows a grab cursor while it can be dragged (not when reordering is locked), and gets a drag handle and move up / move down buttons (the keyboard and screen-reader way, disabled at the ends), and a drop line shows while dragging. `isReorderDisabled` and `reorderDisabledReason` lock reordering while a save runs or for view-only users. The new `reorderListItems` helper applies a move to your array. Without `onReorder` nothing changes.

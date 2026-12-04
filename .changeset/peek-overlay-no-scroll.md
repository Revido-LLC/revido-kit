---
"@revido/kit": patch
---

Peek and `RecordDrawer` no longer scroll away when a picker opens inside them. A `Select` (or Menu, ComboBox, DatePicker) inside a `Popover` inside the drawer could scroll the whole drawer panel on phones as its list took focus, pushing the popover off-screen and closing the list. The panel now clips its overflow (`overflow-clip`) instead of hiding it, so overlays portaled into it can never scroll it.

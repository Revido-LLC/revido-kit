---
"@revido/kit": minor
---

`AppFrame` lays out an app: the sidebar beside the page. The theme's `frame: { inset, radius }` decides how it looks. The default is edge to edge; `inset: 8` makes the page one raised sheet with its own corners, a soft ring and a shadow. Below `md` the page always fills the screen.

`sidebar.current: "raised"` lifts the current sidebar item off the background and gives its icon the brand color. It also takes one value per mode. `SidebarItem` has a `countTone`: `quiet` shows a plain total as text that becomes a solid chip on the current row. `count` alone still means "needs attention". `CountChip` has the matching `quiet` tone.

A `SidebarItem` can be the button of a `PopoverTrigger` or `MenuTrigger`, such as a notifications row. The mobile sheet and a peeking sidebar then stay open. Escape now also closes a peeking sidebar while one of its rows has focus.

`Avatar` has a `badge` with a `badgeLabel`: a small mark at the bottom end corner, in a gap that is cut out of the picture, so it fits any background. `color` gives initials a soft color: `auto` picks one that is always the same for a name, and the theme's `avatar.color` sets it for the whole app. The new `2xl` size is 64px, for a details panel.

`shadow.button` gives primary buttons a light top edge and a small brand shadow. It is 0, flat, by default. A theme part that is not an object, such as `frame: 8`, is now refused with a clear error.

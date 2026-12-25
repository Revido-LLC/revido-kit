---
"@revido/kit": minor
---

Set the look in the theme. `createTheme` now takes independent values for corners (`radius.button`, `radius.badge`), shadows (`shadow.card`, `shadow.hover`), lines (`border.subtle`, `.default`, `.strong`, `.input`) and page shade (`surface.page`, `surface.canvas`). Every component follows them, and the defaults are the current Revido look. New `rounded-button` and `rounded-badge` utilities follow the same values.

`shape="button"` gives a field the corners of the theme's buttons, so a toolbar of fields and buttons always matches. `Button` and `ButtonGroup` use the same name for their default.

`Button` has a `primary-outline` variant for a main action repeated on every row beside one filled primary. `SidebarItem` accepts `aria-current="true"` for rows that switch a view on the same page.

`MultiComboBox` keeps its arrow at the end of the field when the chips wrap onto more lines.

Cards keep their focus and selection rings in dark mode: the flat dark `--shadow-card` was `none`, which made the browser drop the whole shadow list.

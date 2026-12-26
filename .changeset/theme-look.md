---
"@revido/kit": minor
---

Set the look in the theme. `createTheme` now takes independent values for corners (`radius.button`, `radius.badge`), shadows (`shadow.card`, `shadow.hover`), lines (`border.subtle`, `.default`, `.strong`, `.input`) and page shade (`surface.page`, `surface.canvas`). Page and shell shades also take `{ light, dark }`: dark mode has steps of its own, `925` or `950` for the page and `925` to `1000` for the shell. `radius.composer` sets the corners of a raised composer on their own. Every component follows them, and the defaults are the current Revido look. New `rounded-button` and `rounded-badge` utilities follow the same values.

`shape="button"` gives a field the corners of the theme's buttons, so a toolbar of fields and buttons always matches. `Button` and `ButtonGroup` use the same name for their default.

`Button` has a `primary-outline` variant for a main action repeated on every row beside one filled primary. `SidebarItem` accepts `aria-current="true"` for rows that switch a view on the same page.

`MultiComboBox` keeps its arrow at the end of the field when the chips wrap onto more lines, and a placeholder that does not fit ends in "…".

The track of `Tabs` and `SegmentedControl` has a thin line in dark mode, where it was hard to see.

Cards keep their focus and selection rings in dark mode: the flat dark `--shadow-card` was `none`, which made the browser drop the whole shadow list.

`createTheme` names what is wrong instead of failing later or doing nothing: an unknown name such as `radius.buton`, a color that is not one, an unknown `density` or an empty font (`font.features` takes `"normal"` for none). A theme with a typo that was ignored until now throws.

Text on a brand color is white or dark by measured contrast. That changes the button text of a few full colors, such as the red `#DC2626`, from dark to white, where dark was too faint. Dots of categories stay visible on a selected row in every brand.

Render your theme file again after this update (`renderTokensCss`), so the new values are in it.

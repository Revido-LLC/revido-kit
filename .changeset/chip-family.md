---
"@revido/kit": minor
---

Chips in three families that look different at a glance: labels say what kind or state something is, things are people, tags and files, and controls are filters and choices. All of them now share one set of styles.

New `Chip`: a person, tag or picked value with `leading` (an Avatar, picture or icon), `onRemove`, `onPress`, `isSelected`, `isInvalid` and `isDisabled`.

`Badge` has an `icon` prop, a `plain` variant (dot and text without a ring, for dense lists) and eight category tones instead of four. `createTheme({ colors: { categories: [...] } })` sets your own colors, up to eight; the Kit makes a readable dot, text and tint from each, in both modes.

What looks different without a change in your code:

- `Badge` with a category tone shows a colored dot, a ring and neutral text. `variant="soft"` keeps the former tint. `badgeVariants()` draws no dot, so it still returns the tint.
- The `dot` variant has a surface fill and primary text, and a small Badge or CountChip has 12px text instead of 11px. Long text ends in an ellipsis; beside a dot or `icon` the text is in its own element inside the Badge.
- `KanbanCardTag` with a category tone uses the dot look.
- `TagField`, `MultiComboBox` and `RecordChip` show their values with a ring instead of a gray or colored fill, at 28px in a field. A `tone` in `MultiComboBox` is a dot. Remove buttons react within 24px, and 44px on touch.
- `AttachmentChip` and `AttachmentCard` have a 36px tile in the color of the file kind and larger corners, 1.5 times `radius.card`. A failed upload shows its reason.
- An active filter in `FilterBar` has the brand fill and the corners of a button (`radius.button`), like the Filter button beside it.

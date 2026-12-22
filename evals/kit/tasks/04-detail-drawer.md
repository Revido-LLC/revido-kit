# Detail drawer

Open a record in Kit `Sheet` (side panel) from a list row. Header shows title +
subtitle; body has two sections; footer Cancel + Save (primary last). Support
Escape to close.

## Acceptance

- Uses Kit Sheet (not Radix Dialog-as-sheet)
- Escape closes the drawer and focus returns to the row
- No `z-[N]` overrides
- `kitEslint` (`--max-warnings 0`, restyle warnings count) + `tsc` clean

## Checks

- requires `<Sheet\b`
- requires `(isOpen|SheetTrigger|onOpenChange)`
- forbids `z-\[`

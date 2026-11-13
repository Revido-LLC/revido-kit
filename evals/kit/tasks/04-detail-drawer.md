# Detail drawer

Open a record in Kit `Sheet` (side panel) from a list row. Header shows title +
subtitle; body has two sections; footer Cancel + Save (primary last). Support
Escape to close.

## Acceptance

- Uses Kit Sheet (not Radix Dialog-as-sheet)
- `useShortcut` / overlay keyboard dismiss works
- No `z-[N]` overrides
- `kitEslint` (`--max-warnings 0`, restyle warnings count) + `tsc` clean

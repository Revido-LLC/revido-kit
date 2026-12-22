# Filterable list with FilterBar / ViewToolbar

Build a client list page: `PageHeader` with count + primary “New client”,
`ViewToolbar` (or FilterBar pattern) with search + one Filter + `DisplayOptions`,
and a `ListView` of 5 fixture rows (`ListRow` title + subtitle + trailing Badge).

## Acceptance

- Kit-only imports; ListView keyboard (arrow / Enter) works
- Display control is a single DisplayOptions — not separate Board/List buttons
- Empty state uses Kit `EmptyState` when the search matches nothing
- `kitEslint` (`--max-warnings 0`, restyle warnings count) + `tsc` clean; axe serious = 0

## Checks

- requires `<PageHeader\b`
- requires `<(ViewToolbar|FilterBar)\b`
- requires `<DisplayOptions\b`
- requires `<ListView\b`
- requires `<ListRow\b`
- requires `<EmptyState\b`

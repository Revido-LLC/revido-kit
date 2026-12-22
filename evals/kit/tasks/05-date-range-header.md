# Date-range report header

A report page header with `PageHeader` title “Revenue” and a Kit
`DateRangePicker` (compact) defaulting to the last 30 days. Changing the range
updates a muted summary line (“1 Sep – 30 Sep”).

## Acceptance

- Values are `@internationalized/date` via Kit re-exports (`parseDate` / `today`)
- No `react-day-picker`
- Light + dark OK; `kitEslint` (`--max-warnings 0`, restyle warnings count) + `tsc` clean

## Checks

- requires `<PageHeader\b`
- requires `<DateRangePicker\b`
- requires `(subtract|today)\(`
- forbids `new Date\(`

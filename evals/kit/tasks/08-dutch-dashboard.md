# Dutch revenue dashboard

Build a small dashboard in Dutch: three `StatCard`s (omzet, open facturen,
nieuwe klanten) and one Kit chart of revenue for six months. Kit-owned text and
number formats must be Dutch too, not only your own labels.

## Acceptance

- `KitProvider` receives `locale="nl-NL"` and a `messages` catalog for the Kit text on screen
- Amounts are formatted as euros by the Kit or `Intl`, never by hand
- The chart has a readable title
- Works at 390px without sideways scrolling

## Checks

- requires `<StatCard\b`
- requires `<(BarChart|ComboChart|GroupedBarChart|StackedBarChart)\b`
- requires `locale="nl-NL"`
- requires `messages=`

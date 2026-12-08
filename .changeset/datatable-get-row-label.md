---
"@revido/kit": minor
---

Add an optional `getRowLabel` to `DataTable`: a readable name for each row that fills `{row}` in the row selection checkbox's `Select {row}` message, so a screen reader announces "Select Invoice INV-204" instead of a technical row id such as `3f2a…:EUR`. An empty or blank result, or omitting the prop, keeps the row `id`, so existing screens do not change. Selection stays keyed by `id`. No new message key; `LOCALIZATION.md` notes how `{row}` is filled.

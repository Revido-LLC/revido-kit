---
"@revido/kit": minor
---

Add `BulkActionBar` (floating selection bar with count, Clear, actions and a ⋯ menu, plus `useBulkActionBarInset()` so the last row stays visible), `Steps` (horizontal wizard progress, ported from the beta StepIndicator of #74 gap 7), `TagField` (free-text tags from Enter, comma, Tab or paste) and `RadioCard` / `RadioCardGroup` (radio options as cards with a leading logo and a trailing price). `DataTable` no longer renders its pager when there are no rows, so an `emptyState` is not followed by "0–0 of 0". `CommandDialog` and `CommandList` get a `size` prop (`lg` = up to 60% of the viewport). New Kit messages: `Bulk actions`, `Remove {tag}`, `Step {current} of {total}`.

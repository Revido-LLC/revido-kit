---
"@revido/kit": minor
---

Add `size` to the list view controls `FilterButton`, `SortMenu` and `DisplayOptions` (same values as `Button` `size`: `xs`, `sm`, `md`, `lg`, icon sizes). Default stays `sm` (28px), so existing screens do not change. Set `size="md"` to match md fields (Select, SearchField) at 32px in one toolbar. The icon follows the size, and the FilterButton count badge uses a larger type step at `md` and `lg`. The "Toolbar with pill fields" example now uses md fields and `FilterButton size="md"` so every control is 32px tall.

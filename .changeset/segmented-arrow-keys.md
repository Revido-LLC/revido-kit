---
"@revido/kit": minor
---

**`onChange` of a `SegmentedControl` now runs for each option that the arrow keys pass.** Where a choice starts slow work, such as loading data, set `keyboardActivation="manual"` for what it did before: the arrow keys only move the focus, and Space or Enter chooses.

The arrow keys choose now because they do in any radio group. In a `Toolbar` they still move between its controls.

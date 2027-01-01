---
"@revido/kit": minor
---

The arrow keys choose in a `SegmentedControl`, as in any radio group; before, they only moved the focus and Space chose. `onChange` now runs for each option passed on the way. Where a choice starts slow work, such as loading data, set `keyboardActivation="manual"` to keep the arrow keys for the focus and choose with Space or Enter. In a `Toolbar` the arrow keys still move between its controls.

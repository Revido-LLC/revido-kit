---
"@revido/kit": patch
---

Tabs: two more presses made before the page is interactive now count. A press with the main mouse button or a tap on a tab that folds into More as the page hydrates opens that tab, not More. A press on a Kit `Button` inside a tab presses the button. A press on a folding tab does nothing when it is cancelled, turns into a scroll, or is released away from the place where that tab was, or on something that has come to cover it. A tab focused before the page was interactive that folds into More no longer leaves the strip without a tab stop. A middle press on a tab that folds during the press still opens nothing.

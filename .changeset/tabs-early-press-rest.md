---
"@revido/kit": patch
---

Tabs: two more presses made before the page is interactive now count. A press on a tab that folds into More as the page hydrates opens that tab, not More. A press on a Kit `Button` inside a tab presses the button. A press released anywhere but on its own tab does nothing, and a focused tab that folds into More no longer leaves the strip without a tab stop.

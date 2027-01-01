---
"@revido/kit": patch
---

`PageBar` is a banner only where a banner may stand, outside `<main>`; inside it no longer adds one. In a narrow place its buttons take a row of their own instead of being cut off. A test that finds the bar by the role `banner` inside `<main>` can use `[data-slot=page-bar]`.

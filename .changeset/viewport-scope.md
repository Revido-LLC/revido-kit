---
"@revido/kit": minor
---

`KitViewportScope` lets an app shown in a part of a page take its layout from the width of that part. The page parts (`PageProvider`, `PageBar`, `PageHeader`, `PageContent`, `PageInset`, `PageEdge`), `FilterButton` and `DisplayOptions` follow it. Without a scope nothing changes: they follow the window. `at-sm:`, `at-md:`, `at-lg:` and `below-sm:` do the same for your own classes.

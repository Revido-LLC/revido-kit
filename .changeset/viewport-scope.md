---
"@revido/kit": minor
---

`KitViewportScope` lets an app shown in a part of a page take its layout from the width of that part. `AppFrame`, `Sidebar`, the page parts (`PageProvider`, `PageBar`, `PageHeader`, `PageContent`, `PageInset`, `PageEdge`), `ResponsivePanel`, `FilterButton` and `DisplayOptions` follow it, and a `Sheet` opens inside it. Without a scope nothing changes: they follow the window. `at-sm:`, `at-md:`, `at-lg:`, `below-sm:` and `below-md:` do the same for your own classes.

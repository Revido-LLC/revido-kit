---
"@revido/kit": patch
---

`Sidebar`, `PageBar`, `ResponsivePanel` and `DateRangePicker` change to their phone layout at the same width as the classes `sm:` and `md:`, also when the browser has a larger font. Before, they counted in pixels, so between the two widths a page could have half of each layout. With the usual 16px nothing changes. A test that fakes `matchMedia` for these widths now gets `(min-width: 48rem)` instead of `(min-width: 768px)`.

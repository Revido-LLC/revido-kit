---
"@revido/kit": patch
---

A self-padded `Card` (`padding="sm" | "md" | "lg"`) now owns its padding when it is composed with `CardHeader`, `CardContent` and `CardFooter`: the parts drop their own padding and the Card spaces them by its gap, so content is inset once (it was inset twice, 40px instead of 16px for `md`). A `RecordDrawer` breadcrumb is always one line: plain text passed to `breadcrumb` is cut with an ellipsis instead of wrapping under the navigation. Both are measured in browser tests.

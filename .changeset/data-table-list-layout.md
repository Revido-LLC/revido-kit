---
"@revido/kit": minor
---

`DataTable` takes `verticalAlign="top"` for rows with several lines. As a list on a phone it has no dot for a value that shows nothing, and keeps row actions beside the title or after the details, wherever their column stands. It knows that column by the last whole word of its id, such as `actions`, `rowMenu` or `row_actions`, so `transactions` or `shippingOptions` is a value like any other.

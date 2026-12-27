---
"@revido/kit": minor
---

`Select`: a press outside an open list only closes it, as `Menu` does. Before, the same press also activated what was under the pointer. While the list is open, the rest of the page is hidden from assistive technology, so a test that looks up something behind an open list may need `hidden: true`.

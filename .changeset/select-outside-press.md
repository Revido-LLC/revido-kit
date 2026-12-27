---
"@revido/kit": minor
---

`Select`: a press outside an open list only closes it, as `Menu` does. Before, the same press also activated what was under the pointer. While the list is open, as with a `Menu`, the page does not scroll, focus stays in the list and the rest of the page is hidden from assistive technology. Tests can notice: something behind an open list needs `hidden: true`, and the list's popover has the role `dialog`.

`Select` and `Menu`: opened again while the last one still fades out, the list has focus, so the arrow keys and Escape work.

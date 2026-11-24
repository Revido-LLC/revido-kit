---
"@revido/kit": minor
---

Add `reloadDocument` to `Button`. With `href` it renders a plain `<a href>` that the Kit router never intercepts, for targets that must be a real page load: an API route that sets a cookie and redirects to another site, a file download or a sign-out. It keeps every variant and size; `loading` or `disabled` leave it without an `href` and out of the tab order, as a router link is. New `target`, `rel` and `download` props apply to it; `target="_blank"` adds `rel="noopener noreferrer"` and a screen-reader note that it opens in a new tab (the existing `(opens in a new tab)` message).

Add `DescriptionList`, a read-only semantic `<dl>` of terms and details for settings and summary cards. One column in a narrow container and two from the container's `md` width; long values wrap, and empty details show a dash that screen readers announce as `None`. Use `PropertyGrid` for editable record properties and `StatGroup` for headline numbers.

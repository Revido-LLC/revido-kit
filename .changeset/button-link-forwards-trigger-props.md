---
"@revido/kit": patch
---

A `Tooltip` around a link-style `Button` now opens on hover and keyboard focus. `Button` with `href` (router or `reloadDocument`) and `Button asChild` around an `<a>` now hand the ref, `tabIndex`, ids, `data-*`, `aria-*` and event handlers a parent injects (a Tooltip's pointer, focus and keyboard handlers, a Radix trigger's props) to the anchor they render, instead of dropping them, and chain them with the Button's own press handlers; `onClick` is honoured on links too. `Slot` (behind `asChild`) now merges its ref with the child's own. This also removes the "`<Focusable>` child must be focusable" warning. No new props.

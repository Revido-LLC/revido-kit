---
"@revido-llc/kit": minor
---

Peek now contains focus. Tab and Shift+Tab no longer reach page controls hidden under it, at any width, and Escape or the close button return focus to the element that opened it.

- **Partial-width Peek (the default).** Page controls whose centre lies under the Peek become `inert` (and are released as soon as the Peek, the viewport or the page scroll moves them out from under it). The visible rest of the page stays usable, so Peek keeps its "look at a record beside the list" job. Tab from the Peek's last control goes to the opener (else the first reachable page control); Shift+Tab from its first control goes to the last reachable page control; Tab and Shift+Tab at the edges of the page wrap into the Peek, so focus never falls to BODY.
- **Full-width Peek (width within 2 px of the viewport, e.g. 375 px phones or `expanded` without a shell inset).** Modal: `aria-modal="true"`, every other child of `<body>` is `inert`, and Tab/Shift+Tab wrap between the first and last control.
- **Why this approach for partial width.** We considered making every Peek modal, and reflowing the page. A modal Peek would break the non-modal contract that list-plus-record screens rely on, and Kit cannot reflow an application's layout. Making only the covered region inert keeps that contract and still removes the keyboard trap, and the same rule (inert what is under the Peek) covers every width in between.
- **Resize handle.** It is removed from the tab order (not rendered) when the Peek is full width. When present it is the Peek's first tab stop and now exposes `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-controls` next to `role="separator"` / `aria-orientation`; Left/Right arrows still resize.
- Page controls added while a partial Peek is open are re-checked; new children of `<body>` added while a full-width Peek is open are not made inert (portal your own overlay inside the Peek).

No prop changes. Adds the internal `getTabbables` helper and an end-to-end focus suite (`e2e/peek-focus.spec.ts`).

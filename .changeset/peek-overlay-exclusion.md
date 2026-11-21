---
"@revido-llc/kit": patch
---

Fix Peek focus containment making overlays above it unusable. With a part-width Peek open, a Dialog, AlertDialog, popover, menu, listbox, tooltip or toast opened from inside it (usually portaled to `<body>`, outside the Peek) had its controls made `inert` because their centre lay under the Peek, so confirmations could not be clicked.

Containment now never makes inert, and never wraps Tab out of, anything in an overlay layered above the Peek: Kit and React Aria overlay markers (`role="dialog"`/`"alertdialog"`, `aria-modal`, `data-react-aria-top-layer`, Kit dialog/sheet overlays, floating Kit layers, tooltips, toasts) and any root added to `<body>` after the Peek opened. While such an overlay is open, focus belongs to it and Peek's Tab wrapping does not act; when it closes, focus returns to the control in the Peek that opened it.

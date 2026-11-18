---
"@revido-llc/kit": patch
---

Every `Button` size, icon sizes included, now has a hit area of at least 44×44px on coarse pointers (`@media (pointer: coarse)`), so apps no longer need `min-h-11` overrides for touch. The hit area is an invisible `::after` pseudo-element centred on the button; the visible size and layout are unchanged on every pointer type. Buttons placed closer than 44px apart (dense toolbars) get overlapping hit areas. A caller's `absolute`, `fixed` or `sticky` class still replaces the button's own `relative` and positions the hit area with it.

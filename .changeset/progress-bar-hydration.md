---
"@revido/kit": patch
---

NextTopProgressBar: no hydration warning when a drawer, sheet or dialog is open on page load. The overlay made the bar's server-rendered element `inert` before React had hydrated it; the bar is now added after hydration. The page behind the overlay is inert from the moment it opens, as before.

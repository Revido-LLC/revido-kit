---
"@revido/kit": minor
---

Theme values per mode and per part. Line strengths, `shadow.hover` and the backgrounds below take one value for both modes, or `{ light, dark }`; a mode left out keeps its default.

`chat` sets conversations on their own: `surface`, `incoming` and `outgoing` backgrounds, `border` strength and bubble `radius`. `sidebar` sets the navigation: `surface`, the color of the `current` item and a brand `marker` beside it. Backgrounds go by role (`page`, `canvas`, `raised`, `sunken`, `brand`), so they fit both modes and keep text readable. `font.labels: "sentence"` turns off the uppercase of small group labels.

`Sidebar` has an `itemSize`: `lg` gives its items the list row height, in the footer too. `bg-background-brand` is an opaque brand tint for a selected row or panel that covers other content.

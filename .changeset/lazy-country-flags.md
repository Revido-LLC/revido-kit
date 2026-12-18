---
"@revido/kit": patch
---

The country flag drawings (~330 KB, 58 KB compressed) load when the first flag is shown. Since 0.20.0 every app with a Select, Menu or ComboBox shipped them, also without a country field. `CountryFlag` and flag options show their frame at once, at the same size, so nothing moves when the drawing appears; `CountryFlag` is now a client component: server-rendered HTML, and a page without JavaScript, holds the frame only. `hasCountryFlag` still answers at once.

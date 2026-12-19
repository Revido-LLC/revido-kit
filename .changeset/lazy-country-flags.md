---
"@revido/kit": patch
---

The country flag drawings (~330 KB, 58 KB compressed) load when the first flag is shown. Since 0.20.0 every app with a Select, Menu or ComboBox shipped them, also without a country field. `CountryFlag` and flag options show their frame at once, at the same size, so nothing moves when the drawing appears. If the drawings fail to load, the frame stays empty: Next apps try again when the connection returns, Vite apps after a page reload. `CountryFlag` is now a client component: server-rendered HTML, and a page without JavaScript, holds the frame only. `hasCountryFlag` still answers at once.

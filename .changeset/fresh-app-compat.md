---
"@revido/kit": minor
---

The Kit installs and builds in a new Next.js app.

- ESLint 10 and Motion 15 are accepted, next to ESLint 9 and Motion 14. `npm install @revido/kit` no longer fails with ERESOLVE in a new app.
- `revido init` adds `@import "tailwindcss"` before the Kit import when no stylesheet loads Tailwind. It warns when Tailwind is not in `package.json`, when the stylesheet still has Tailwind 3 directives, and when another stylesheet than the one with the Kit import loads Tailwind.
- Calendar, RangeCalendar, DatePicker, DateRangePicker and TimeField: the docs show the `<Suspense>` wrapper that Next.js needs with `cacheComponents`. The components did not change.
- The README lists what needs TipTap: `/editor`, `/examples` and some of the `/examples/*` paths.

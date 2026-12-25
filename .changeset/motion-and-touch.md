---
"@revido/kit": minor
---

Motion and touch. A bottom sheet follows the finger from its grabber: the backdrop fades with it, a flick closes it, and it can be caught again while it moves. Before, it stayed still and closed only after a slow swipe of 72px.

`CommandDialog` opens and closes at once, without fade or zoom. Popovers, menus, selects, date pickers and tooltips grow from their trigger instead of from their own center. Fields, rows, chips, cards and links no longer keep the hover look after a tap on a touch screen.

The lowest supported `motion` is now 14.9.1: from 14.2 the browser moves sheets and side panels by itself, so they stay smooth on a busy page, and 14.9.1 has the fixes that followed. Version 15 still works.

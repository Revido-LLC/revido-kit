---
"@revido/kit": minor
---

Motion and touch. A bottom sheet follows the finger from its grabber: the backdrop fades with it, a flick closes it, and it can be caught again while it moves. Before, it stayed still and closed only after a slow swipe of 72px.

`CommandDialog` opens and closes at once, without fade or zoom. Popovers, menus, selects, date pickers and tooltips grow from their trigger instead of from their own center. Fields, rows, chips, cards and links no longer keep the hover look after a tap on a touch screen.

Popovers, menus, dialogs and images turn around from where they are when they are closed while still opening, instead of flashing to full first. Dialogs now fade out as well. A layer that is closed the moment it opens no longer stays behind, invisible and in the way of every tap. Layers that are closing let clicks through: the page answers the first click after closing a sheet.

A sheet without a backdrop gives focus back to the button that opened it. Sheets and dialogs that are opened again while they close take focus back.

`Disclosure`, `Accordion` and `CollapsibleCard` open and close at the same smooth height and can be turned around halfway. `CollapsibleCard` still removes its content once it is closed, now after the movement. The `className` of `AccordionContent` goes on the padded content inside the moving panel.

Holding an arrow key no longer makes a calendar flicker, and tabs follow the keyboard without a delay. `BulkActionBar` turns around when a selection changes while it moves. `TopProgressBar` starts again from the left on a new load instead of running backwards. A pinned `Reveal` no longer moves from its place after its entrance, and in a staggered entrance the items after the eighth no longer come first. With reduced motion, the ring around a highlighted chat message stands still and then goes away.

The lowest supported `motion` is now 14.14.0. From 14.2 the browser moves sheets and side panels by itself, so they stay smooth on a busy page, and 14.14.0 has the fixes that followed. Version 15 still works.

A `Dialog` or `Sheet` that is closing takes no more keys, so a quick second Enter does not save or delete twice. `finalFocusRef` leaves the focus alone when someone already went on into a field. A bottom sheet that closes while its grabber is held can be dragged again the next time. The panels of `Accordion`, `Disclosure` and `CollapsibleCard` clip only while they move.

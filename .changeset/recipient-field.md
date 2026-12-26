---
"@revido/kit": minor
---

`RecipientFields` takes the To, Cc and Bcc of a message, `RecipientField` one line of people. People show as chips with their name; typing filters your own list (`suggestions`) or a search (`onSearch`), and any other address can be typed or pasted, also as `Name <a@b.c>` or a whole list.

No address gets lost: a wrong one stays as an error chip that can be edited, a double one is named with the line that has it, and what does not fit `maxRecipients` stays in the input. Chips can be edited, copied, moved to another line and removed with the keyboard, a mouse or a finger. `variant="plain"` gives rows without a frame for the header of a composer, and `isCollapsible` folds them to one line such as "Mark, Lisa and 3 more" that still counts Bcc and keeps Cc and Bcc one press away.

`parseRecipients`, `formatRecipient` and `isEmailAddress` do the same work outside the field.

`TagField` now also splits on a comma from the on-screen keyboard of a phone, pastes at the cursor, and keeps your text when you switch to another window.

`parseRecipients` also reads the list Outlook copies (`Visser, Mark <mark@example.com>; …`, divided by semicolons or new lines), copied `mailto:` links, also with several addresses, and wide commas, and takes invisible characters out of an address. `isEmailAddress` refuses those characters.

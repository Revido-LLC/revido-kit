---
"@revido/kit": minor
---

`EmailMessage` and `EmailThread` show received, sent and prepared email the way an inbox does, instead of in a chat bubble: sender with address, a "to me, cc Tom" line that opens all recipients, the body, quoted text behind a "…" button, files and actions. A thread has one subject, opens the newest and unread emails, folds older ones and can close to one row in a list. `avatarShape="company"` gives a sender that is a company a square picture. Received email cannot hide who sent it: the details always open to the real address, and a name with an "@" gives way to it. The docs have a recipe for cleaning HTML from outside. To send email, keep using `renderEmail`.

`DescriptionList` has `layout="inline"`: terms in one column, values aligned in the next.

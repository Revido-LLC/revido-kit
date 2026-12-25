---
"@revido/kit": minor
---

`EmailMessage` and `EmailThread` show received, sent and prepared email the way an inbox does, instead of in a chat bubble: sender with address, a "to me, cc Tom" line that opens all recipients, the body, quoted text behind a "…" button, files and actions. A thread has one subject, opens the newest and unread emails, folds older ones and can close to one row in a list. To send email, keep using `renderEmail`.

`DescriptionList` has `layout="inline"`: terms in one column, values aligned in the next. `AttachmentList` and `AttachmentCard` have `size="lg"`: a roomier tile with a tinted square per kind of file.

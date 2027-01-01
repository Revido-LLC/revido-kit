---
"@revido/kit": minor
---

`AlertDialog` takes `onError`, which gets the error when `onConfirm` fails. The dialog stays open, so you can show a message and let people try again. Without it nothing changes: the dialog stays open and the error is an unhandled rejection.

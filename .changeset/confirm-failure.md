---
"@revido/kit": minor
---

When `onConfirm` of `useConfirm` fails, the dialog stays open, says "Couldn't complete the action. Try again." and focus stays in it. The error goes to the console and is no longer an unhandled rejection. If you show your own message or report the error, do that in the new `onError`, which takes the place of the message. An `AlertDialog` that stays open after its work keeps focus too.

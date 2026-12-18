---
"@revido/kit": patch
---

ComboBox: pressing Enter when the best match is the option that is already selected restores its name and closes the list, instead of leaving the typed text and the open list. Typing text that hides the selected option and then pressing Escape or Enter, or leaving the field, puts the name of that option back instead of leaving the field empty. Enter also skips a disabled best match, and no longer picks an option while it confirms IME text.

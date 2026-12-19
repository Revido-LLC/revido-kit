---
"@revido/kit": patch
---

ComboBox: text that hides the selected option no longer leaves the field empty when the list closes without a pick (Escape, Enter, Tab, scrolling): the name of the selected option comes back, and `onInputChange` reports it. With `filter="none"` this needs the selected option in `items`. Enter on the option that is already selected restores its name and closes the list. Enter picks the first match only after typing, skips disabled options, and leaves text that an input method is still composing alone.

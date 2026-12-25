---
"@revido/kit": patch
---

`NumberField` saves the number it shows after every edit. Deleting a digit too many brings back the number that was there (`1,23`, a 4, Backspace: 1.23, no longer 123), a comma that is taken back leaves the number as it was, and a second amount typed after the decimals of the first is refused instead of joined to it. Undo and redo only bring back what the field showed, so they no longer mix an old text into a formatted one. An empty percentage sends an empty value with its form, not 0, and reads `,5` like every other field.

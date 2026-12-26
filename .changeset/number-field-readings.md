---
"@revido/kit": patch
---

`NumberField` saves the number it shows after every edit. Deleting a digit too many brings back the number that was there (`1,23`, a 4, Backspace: 1.23, no longer 123), a comma that is taken back leaves the number as it was, and a second amount typed after the decimals of the first is no longer joined to it: the field sends an empty value until the text is a number again, and shows the first amount again when it is left. A number typed or pasted over another starts afresh, a separator you type counts as yours also next to one the field wrote, and typing over a part of a number reads like deleting that part first. Undo and redo only bring back what the field showed, so they no longer mix an old text into a formatted one. An empty percentage sends an empty value with its form, not 0, and reads `,5` like every other field. Ctrl+Backspace and other deletions of a word or a line work, and `1,250` can be pasted over the 250 of `250.5`.

`CurrencyField` refuses a second decimal separator typed into an amount that has one, instead of joining the two: `,853` after `95,00` was saved as 9500853 and an Arabic decimal sign typed into `152,015` as 152015. It also accepts `1,250` pasted over the whole digits of `250.50`.

A `NumberField` nobody edited sends and keeps its exact value, also when the format shows fewer decimals.

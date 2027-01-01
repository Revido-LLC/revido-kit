---
"@revido/kit": patch
---

A `Calendar` on a phone spreads its days over its full width. Two of its buttons have the year that they show in their name. The month button is "Choose month, October 2026", and the year button of the year view is "Back to days, 2026", before "Back to days". Tests that look for the old names need the year. The second name is a new message, `Back to days, {year}`: an app that translates the Kit adds it, or that button is in English.

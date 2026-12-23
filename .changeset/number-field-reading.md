---
"@revido/kit": minor
---

NumberField: `3,80` is no longer read as 380. New `separators` prop for languages the browser has no number data for. A typed or given value is no longer moved to the nearest `step`; only the arrows and buttons use the step. At `size="lg"` the − / + buttons are 44px, one on each side, and their names can be translated through the Kit's messages. Decimals typed in a whole-number field are now rounded when the field is left; before, the separator was dropped. NumberField no longer takes `render`, which it passed on to React Aria before.

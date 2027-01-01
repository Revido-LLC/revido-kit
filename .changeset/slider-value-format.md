---
"@revido/kit": minor
---

`Slider` takes a `valueFormat`, as `Meter` does, to write its value in any way, next to the label and for screen readers: `valueFormat={(value) => value + " px"}`. `Intl.NumberFormat` has no pixels, so `formatOptions` could not.

---
"@revido/kit": patch
---

ComboChart and GroupedBarChart: bars have the same colour as their series in the legend and the tooltip. Before, they were drawn at 45% of it. `highlight` now puts a band behind the category instead of making the other bars paler. Lines in ComboChart have a thin outline in the page colour, so they stay readable where they cross a bar.

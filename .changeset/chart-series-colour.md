---
"@revido/kit": patch
---

ComboChart and GroupedBarChart: bars have the same colour as their series in the legend and tooltip, in light and dark. Before, every bar outside the highlighted category was drawn at 45% strength. `highlight` now marks its category with a quiet band and a stronger label, and lines in ComboChart have a page-coloured edge so they stay readable on a bar.

---
"@revido-llc/kit": patch
---

Tabs and SegmentedControl show the selected segment in dark mode again. The track goes back to the recessed `sunken` surface under the raised pill; 0.9.0 had moved it to the `control` surface, which in dark mode matches the pill exactly while `shadow-card` is off, so the active tab could not be seen. A token-level test now fails if the pill and track surfaces ever stop contrasting in any theme or mode.

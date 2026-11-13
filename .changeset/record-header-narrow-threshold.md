---
"@revido-llc/kit": patch
---

`RecordDrawer` keeps its one-row header at the default drawer's smallest width (560px). The header now stacks the breadcrumb and moves every action into the menu only below 480px, so medium drawers on narrow viewports and small drawers still use the compact layout.

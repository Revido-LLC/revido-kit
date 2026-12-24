---
"@revido/kit": patch
---

Tabs: a press on a tab right after a server-rendered page loads is no longer lost. The tabs keep their elements when React takes over the page, and a press that began just before that moment selects the tab or opens its link once.

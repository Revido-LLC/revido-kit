---
"@revido/kit": patch
---

`CollapsibleCard` and `SetupChecklist` keep the arrow on the title's line in a narrow card. The summary sits beside the title and moves below it only when there is no room. It now has its own `data-slot="collapsible-card-summary"` and is no longer inside `card-action`.

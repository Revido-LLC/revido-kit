---
"@revido/kit": patch
---

Closing a `Sheet`, `Dialog`, `AlertDialog` or `Peek` that was opened from a menu item, a popover or the command palette puts focus back on the button behind it. Since 0.37.0 focus was often lost when the sheet closed within about half a second, so keyboard and screen-reader users started again at the top of the page. A side panel (`modal={false}`) and `Peek` never found that button. `finalFocusRef` still comes first.

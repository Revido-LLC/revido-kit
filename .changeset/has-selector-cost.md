---
"@revido/kit": patch
---

Large pages respond faster. Some Kit styles made the browser style every element on the page again after each small change, such as a menu that opens or a row that is added. Those styles now only touch the few elements they are about: in an inbox with 200 conversations, about 270 instead of 7,700.

`PageBar` carries `data-has-actions` while its page has actions, so controls in the bar can compact themselves with an `md:group-data-has-actions/page-bar:` class. The docs suggested a `group-has-[…]` class for this, which has the same cost: replace it if your app uses it.

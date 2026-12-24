---
"@revido/kit": minor
---

New CurrencyField for amounts in a currency or a plain unit: it groups digits while typing, keeps the caret in place, reports a `number | null` on every edit and reads pasted amounts by the locale's rules. A minus or decimals it does not accept stay visible and block the form instead of becoming another number.

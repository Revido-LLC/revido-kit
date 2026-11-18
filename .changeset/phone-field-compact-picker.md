---
"@revido-llc/kit": patch
---

`PhoneField`: the dial-code picker is now sized to its content (the longest code it can show, plus the chevron) instead of a fixed 5–7rem, and the number input takes the rest of the row. In narrow two-column forms and on phones the number input is no longer narrower than the `+31` picker. The width is stable across country changes, follows `sm` / `md` / `lg`, and the open list still widens to fit country names.

`PhoneField` also stops taking digits once the number reaches the longest possible length for the selected country (libphonenumber metadata; formatting spaces don't count), capped at E.164's 15 digits including the dialling code. When the metadata has no limit, the E.164 cap applies on its own. Typing another digit into a full number is refused. A longer paste keeps the first allowed digits, and a pasted international number switches the country before that country's limit applies. There is no new prop.

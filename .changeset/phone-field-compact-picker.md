---
"@revido-llc/kit": patch
---

`PhoneField`: the dial-code picker is now sized to its content (the longest code it can show, plus the chevron) instead of a fixed 5–7rem, and the number input takes the rest of the row. In narrow two-column forms and on phones the number input is no longer narrower than the `+31` picker. The width is stable across country changes, follows `sm` / `md` / `lg`, and the open list still widens to fit country names.

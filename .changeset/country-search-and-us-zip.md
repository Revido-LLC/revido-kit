---
"@revido/kit": minor
---

Country search and US addresses, from Boekuwzending's feedback on its portal.

- ComboBox puts the options whose label or keyword is the typed text first, then those that start with it, and Enter with no option highlighted picks the first option in place of reverting the text.
- AddressFields finds a country by its English name and common short names in English and Dutch, whatever the form's language: "USA", "VS" and "Amerika" find the United States, "UK" the United Kingdom.
- `validateAddress` refuses a US state that the ZIP code is not in, with the new reason `mismatch` on the state and the right state in `expected`. AddressFields says "10001 is in New York." under the state; the Dutch text is in `addressMessagesNl`. A consumer that switches over `AddressIssue.reason` handles `mismatch`.

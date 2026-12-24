---
"@revido/kit": minor
---

One layout for every transactional email, at `@revido/kit/email`.

- `renderEmail` returns the complete HTML and `renderEmailText` its plain-text alternative, with a dark mode and a phone layout. Pass `reference` to show a record's ID in internal emails.
- Blocks for the body: `emailText`, `emailParagraphs`, `emailActions`, `emailDetails`, `emailSection`, `emailNotice`, `emailList`, `emailItems`, `emailStats`, `emailImage`, `emailLink` and `emailFallbackLink`.
- Everything put into a block or an `emailHtml` template is escaped, and only absolute http(s) addresses become links.
- `emailPalette` has the opaque light and dark colors. `emailColors` is unchanged.

The entry has no dependencies and does not load React, so servers can use it.

---
"@revido/kit": minor
---

Safer amounts and emails, recipes that compile, and a package that is easier to inspect.

- CurrencyField and NumberField: the point of a shortened currency name is no longer read as a decimal separator. Pasting `kr.500` or `Rs.500` gave 0.5; it now gives 500. `500 kr.` is read too.
- `@revido/kit/email`: an object from parsed JSON can no longer pass for markup that is already escaped. `EmailHtml` is now marked with a symbol instead of `kind`, so it does not survive `JSON.stringify`: render an email before you queue it. `emailParagraphs` no longer adds "…" to text with emoji that fits.
- `revido add-recipe`: every recipe is now valid code. Before, 66 of the 301 did not compile, such as `button`, `select` and `currency-field`. Recipes import the hooks, icons and Kit functions they use, and name the values you have to supply on the first lines.
- The component manifest in `@revido/kit/manifest` is published as readable lines instead of one line of 1.3 MB, which package scanners can report as obfuscated code. The data is the same.
- `tw-animate-css` is updated to 1.5.0; installing the Kit no longer warns that it is not maintained.

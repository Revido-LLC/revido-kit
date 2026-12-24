---
"@revido/kit": minor
---

Safer amounts and emails, recipes that compile, and a package that is easier to inspect.

- CurrencyField and NumberField: the point of a shortened currency name is no longer read as a decimal separator. Pasting `kr.500` or `Rs.500` gave 0.5; it now gives 500. `500 kr.` is read too, and so are `NOK. 500` and `S/.500`. A paste that can mean two amounts, such as `USD.500` (500 or 0.5), is refused instead of guessed; `$.50` stays 0.5. An amount pasted into one that keeps its decimals is refused too: `7.00` and `.500` gave 700,500. A NumberField in metres no longer reads `5 mm` as 5. Both read `¥1,234` where the locale writes `￥`. A separator typed after the decimals no longer makes the amount larger: `5.50` and a comma gave 550, and is now refused. Decimals in Sindhi are no longer read ten times too large, and an accounting amount with one bracket is refused instead of read as positive. CurrencyField reads `1.234.567,50` typed key by key in English, and `1,234,567.50` in German. A NumberField with compact notation keeps 1234, shown as `1.2K`, when it is left; it became 1.2.
- `@revido/kit/email`: an object from parsed JSON can no longer pass for markup that is already escaped. `EmailHtml` is now marked with a symbol instead of `kind`, so it does not survive `JSON.stringify`: render an email before you queue it. Values from parsed JSON that are not text no longer make an email throw. `emailParagraphs` no longer adds "…" to text with emoji that fits.
- `revido add-recipe`: every recipe is now valid code. Before, 66 of the 301 did not compile, such as `button`, `select` and `currency-field`. Recipes import the hooks, icons and Kit functions they use, and name the values you have to supply on the first lines. The docs of `OptionItemContent`, `OptionLeadingContent` and `PriorityIcon` no longer import them as types.
- The component manifest in `@revido/kit/manifest` is published as readable lines instead of one line of 1.3 MB, which package scanners can report as obfuscated code. The data is the same.
- `tw-animate-css` is updated to 1.5.0; installing the Kit no longer warns that it is not maintained.

---
"@revido/kit": minor
---

Country flags, a generic country select, and an even Callout padding.

- **CountryFlag** (new): a small SVG flag for an ISO 3166-1 alpha-2 code, in three sizes, decorative (`aria-hidden`; the country name beside it is the label). SVG on purpose: emoji flags render as two letters on Windows. Flags come from the new dependency `country-flag-icons` (MIT, 1.6.x), which every consumer of the Kit now installs; the flag set is ~330 KB of source in a single module, so an app that imports `CountryFlag`, `CountrySelect`, `AddressFields` or `PhoneField` ships all flags (tree-shaking does not apply to the lookup by code).
- **Option leading `{ kind: "flag", country }`** (new): the flag shows in Select, ComboBox, Menu options, closed values and chips like the other leading kinds, at its own 3:2 ratio.
- **CountrySelect** (new): a searchable country picker (ComboBox) with the flag on every option and before the selected name. The value is an ISO alpha-2 code (`value`, `defaultValue`, `onChange`, `name` submits the code); names are localized with `Intl.DisplayNames` in the Kit locale; `countries` restricts and orders the list, `preferredCountries` pins a first group.
- **AddressFields** and **PhoneField** country pickers now show an SVG flag on the selected value and on every option. This is a visible default change for every consumer of these two components: AddressFields drops its emoji flag (blank letters on Windows), PhoneField gains a flag before the dialling code.
- **Callout** (default style change for every consumer): in the default stack layout without actions, a details toggle, dismiss or summary, the padding around the text is now equal on all sides. The icon box and the title no longer add the 28px control row, so a title-only callout is about 8px shorter vertically (16px padding all round); a description keeps a 4px gap under the title. A callout with any control, `density="compact"` and `layout="banner"` are unchanged.

---
"@revido-llc/kit": minor
---

Add literal text style to the editor: TipTap's `textStyle` mark with `color`, `backgroundColor`, `fontSize` and `fontFamily`. Only literal colours (`#rgb`, `#rrggbb`, numeric `rgb()`/`rgba()`), 8–72 `px`/`pt` sizes and plain font-family names validate, parse from pasted HTML (spans, nested spans and legacy `<font color face>`), render in the editor and read-only view, and serialize through the `email` profile's `toHtml`/`fromHtml`; the WhatsApp profiles drop them. Text typed inside a styled run keeps its style. `validateRichDoc` now also refuses paragraph or table alignment outside `left`/`center`/`right`/`justify`, and `fromHtml` reads the `align` attribute of pasted paragraphs. `/editor/codec` exports `safeTextColor`, `safeFontSize`, `safeFontFamily`, `FONT_SIZE_PRESETS` and `FONT_FAMILY_PRESETS`; the editor adds a validated `setTextStyle` command.

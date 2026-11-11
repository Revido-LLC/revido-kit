---
"@revido-llc/kit": minor
---

Add literal text style to the editor: TipTap's `textStyle` mark with `color`, `backgroundColor`, `fontSize` and `fontFamily`, plus validated paragraph alignment.

- Text style is opt-in per profile. The `email` profile allows it; the WhatsApp profiles, editors without a profile and custom profiles that do not list `textStyle` in `allowedMarks` do not. Where it is not allowed, stored text style is dropped from the editor, a pasted style is stripped while the rest of the paste (marks, lists) is kept, and `setTextStyle` returns false. `EditorReadOnly` keeps rendering valid stored text style.
- Safe values are normalized rather than refused: literal and CSS named colours (stored as hex), `px`/`pt` sizes clamped to 8–72 and rounded to two decimals, the safe names of a font-family list, `!important` ignored. Anything else is dropped.
- The editor's paste and `fromHtml` read HTML the same way: block and inline elements pass their text style down (inner values win, attribute by attribute), block alignment (`text-align` or `align`) reaches the paragraphs inside, and legacy `<font color face>` is read. `fromHtml` treats `thead`/`tbody`/`tfoot` as blocks.
- With `toolbar` and a profile that allows text style, the fixed toolbar adds font, font size (BUZ's presets), text colour and highlight controls.
- `validateRichDoc` refuses unknown or unsafe text style attributes (including object member names such as `constructor`) and paragraph or table alignment outside `left`/`center`/`right`/`justify`, without throwing. `Editor` and `EditorReadOnly` drop a stored text style they cannot show safely instead of failing.
- `/editor/codec` exports `safeTextColor`, `safeFontSize`, `safeFontFamily`, `FONT_SIZE_PRESETS` and `FONT_FAMILY_PRESETS`; the editor adds a validated `setTextStyle` command.
- Documents saved with the vendored 0.4.0-heedbox.8 text colour validate and render unchanged.

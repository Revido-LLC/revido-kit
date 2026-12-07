---
"@revido/kit": minor
---

Badge category tones and a clearer StatCard hierarchy.

- `Badge` gets four category tones, `category-1` to `category-4`, for colour-coding the KIND of a chip (delivery type, destination, option) without implying a status. They work in `soft`, `outline` and `dot`, are built on new tokens (`--category-N` for text and dot, `--badge-category-N` for the opaque soft surface; light and dark, AA contrast checked), and none of them is a status hue. Status tones (`neutral`, `primary`, `success`, `warning`, `danger`, `info`) are unchanged and still mean state. New exports: `BADGE_STATUS_TONES`, `BADGE_CATEGORY_TONES`, `BadgeStatusTone`, `BadgeCategoryTone`. `BADGE_TONES` now lists all ten. The Kit does not name the categories: the app picks one tone per kind and keeps it.
- `StatCard` default style change for every consumer: the label is now `text-foreground-secondary` with medium weight (was tertiary grey), and `StatCardAction` is quieter than the label: tertiary text, underlined, cobalt only on hover or press (was always cobalt). Order of importance is value, label, action. Props and markup are unchanged; a consumer that wants the old look has no switch for it.

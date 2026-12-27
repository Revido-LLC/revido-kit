---
"@revido/kit": patch
---

`KitThemeScope` uses its theme's own font, also in menus and dialogs opened from it. It showed the font of the page around it. If your app sets a font on the page without the theme, add that font to the scope's theme, or pass a font class to the scope.

---
"@revido/kit": minor
---

Dark theme: borders of inputs, outline buttons, checkboxes and radios now have at least 3:1 contrast on every surface, and placeholders and other tertiary text at least 4.5:1. New tokens `input-hover` and `input-active` colour the border of a hovered and a pressed control. In the light theme only the hover border of radios, radio cards and progress pills changes, from grey to a brand tint.

An app that overrides `--primary` by hand should also set `--input-hover` and `--input-active`. Saved theme snapshots without them get a matching tint inside `KitThemeScope`.

---
"@revido/kit": minor
---

New ESLint rule `revido-kit/no-margin`: margins and `space-x/y-*` as spacing are reported on every element, in classes and inline styles. Space with the parent's `gap-*`, then padding. An exception needs a `spacing-exception: <reason>` comment on the same line or the line above. It is part of `kitEslint()` as a warning; set `margins: "error"` or `"off"` to change that. If you lint with `--max-warnings 0`, existing margins now need a fix, a reason or `margins: "off"`.

Kit follows the rule everywhere itself, including its emails.

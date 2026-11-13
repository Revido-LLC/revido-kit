---
"@revido-llc/kit": patch
---

Agent-facing material now states the styling contract: use props for colour, type, spacing, size and shape, and keep `className` for placement. `llms.txt`, the README agent section and every `className` prop description say so and point to `revido-kit/no-kit-restyle`; Card `padding` is now documented in the props table and manifest, the Popover surface docs no longer invite padding overrides, and the contributor and eval guides require restyle-clean (`--max-warnings 0`) code.

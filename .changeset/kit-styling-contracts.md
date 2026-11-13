---
"@revido-llc/kit": minor
---

Add the `revido-kit/no-kit-restyle` ESLint rule, which reports classes passed through `className` to Kit components that override colour, type, spacing, size or shape (placement classes stay allowed) and suggests the matching prop. `kitEslint()` enables it as a warning by default; set `restyle` to `"warn"`, `"error"` or `"off"`, list migrated components in `strictRestyle` to make them always error (even when `restyle` is `"off"`, via `revido-kit/no-kit-restyle-strict`), and add re-export shims to `kitImportSources` (they are matched alongside `@revido-llc/kit` and `@revido-llc/kit/next`; an entry ending in `*` is a prefix match). The classifier is exported from `@revido-llc/kit/eslint/restyle`. Apps should enable it, start with warnings, and move components to `strictRestyle` as they are cleaned up. When you add a component to `strictRestyle`, rename its disable comments to `revido-kit/no-kit-restyle-strict`.

Add the props the rule points to: `Card` `padding="none" | "sm" | "md" | "lg"`, `Label` `tone="default" | "muted"` and `size="sm" | "md"`, `Button` `variant="quiet"`, and `Input` `size="md" | "compact"`. Kit examples and copyable snippets now follow the rule; the chat "Mixed thread" composer uses the standard bordered `Input` and record-drawer list rows use `ListRowButton`.

`Input` gains `size="md" | "compact"`. A numeric `size` keeps working: it is forwarded to the native `size` attribute and the field stays `md`. Numeric `size` is deprecated; pass `"md"` or `"compact"`.

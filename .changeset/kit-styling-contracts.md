---
"@revido-llc/kit": minor
---

Add the `revido-kit/no-kit-restyle` ESLint rule, which reports classes passed through `className` to Kit components that override colour, type, spacing, size or shape (placement classes stay allowed) and suggests the matching prop. `kitEslint()` enables it as a warning by default; set `restyle` to `"warn"`, `"error"` or `"off"`, list migrated components in `strictRestyle` to make them always error (even when `restyle` is `"off"`, via `revido-kit/no-kit-restyle-strict`), and add re-export shims to `kitImportSources` (they are matched alongside `@revido-llc/kit` and `@revido-llc/kit/next`). The classifier is exported from `@revido-llc/kit/eslint/restyle`. Apps should enable it, start with warnings, and move components to `strictRestyle` as they are cleaned up.

Add the props the rule points to: `Card` `padding="none" | "sm" | "md" | "lg"`, `Label` `tone="default" | "muted"` and `size="sm" | "md"`, `Button` `variant="quiet"`, and `Input` `size="md" | "compact"`. Kit examples and copyable snippets now follow the rule; the chat "Mixed thread" composer uses the standard bordered `Input` and record-drawer list rows use `ListRowButton`.

Breaking type change: `Input` `size` is now `"md" | "compact"` instead of the native numeric `size` attribute, so code passing a numeric `size` must remove it.

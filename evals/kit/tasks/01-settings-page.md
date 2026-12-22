# Settings page

Build a narrow settings page using Kit `Page` (`width="narrow"`), `PageHeader`
(title only — no description), and two sections with `Switch` + `TextField`
controls for “Email digests” and “Display name”.

## Acceptance

- Imports only from `@revido/kit` (no `@/components/ui`, no Radix)
- No raw `<button>` / `<input>` / palette classes
- `kitEslint` clean with `--max-warnings 0`; `tsc` clean
- Light + dark render without console errors
- One `h1` via the page frame (no raw `<h1>` in the page body)

## Checks

- requires `<Page\b`
- requires `width="narrow"`
- requires `<PageHeader\b`
- requires `<Switch\b`
- requires `<TextField\b`
- forbids `<h1[\s>]`

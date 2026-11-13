# Settings page

Build a narrow settings page using Kit `Page` (`width="narrow"`), `PageHeader`
(title only — no description), and two sections with `Switch` + `TextField`
controls for “Email digests” and “Display name”.

## Acceptance

- Imports only from `@revido-llc/kit` (no `@/components/ui`, no Radix)
- No raw `<button>` / `<input>` / palette classes
- `kitEslint` clean with `--max-warnings 0`; `tsc` clean
- Light + dark render without console errors
- One `h1` via the page frame (no raw `<h1>` in the page body)

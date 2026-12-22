# Create-client form with validation

A create form in a Kit `Sheet` (or `Dialog`): `TextField` name (required),
`TextField` email, `Select` for tier. Submit disabled until name is non-empty;
show field errors with the Kit field's own error props.

## Acceptance

- Primary action last (rightmost) in the footer
- Soft-tint danger not used for primary submit
- No native `<form>` controls outside Kit field components
- `kitEslint` (`--max-warnings 0`, restyle warnings count) + `tsc` clean

## Checks

- requires `<(Sheet|Dialog)\b`
- requires `<TextField\b`
- requires `<Select\b`
- requires `errorMessage|isInvalid`
- forbids `variant="danger"`

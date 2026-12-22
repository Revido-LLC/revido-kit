# Orders table with selection

Build an orders page: `PageHeader` titled "Orders" and a Kit `DataTable` with 12
fixture orders (number, customer, status, total), five per page. People can sort
by total, select rows, and see the selected count with a "Clear" action.

## Acceptance

- Status is a Kit `Badge` with a semantic tone; totals align to the end
- Every selection checkbox has a readable name such as the order number, not an id
- Selecting all on one page does not lose the selection on another page
- `kitEslint` (`--max-warnings 0`) + `tsc` clean

## Checks

- requires `<DataTable\b`
- requires `getRowLabel`
- requires `<Badge\b`
- requires `tone=`

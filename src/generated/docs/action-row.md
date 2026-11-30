# ActionRow

> End-aligned row of action buttons with the primary action last, an optional helper at the start, and a full-width stack in a narrow container.

- Status: **beta**
- Category: Actions
- Import: `import { ActionRow } from "@revido/kit";`
- Live docs: /design/components/action-row

The one place a group of action buttons is laid out: end-aligned (right in left-to-right pages),
wrapping, the primary action last. Use it for form, dialog, card and page-section actions instead of
a hand-rolled `<div className="flex gap-2">`. It reorders direct Buttons so the primary comes last
and warns in development when the source order was wrong. A `helper` sits at the start.

`CardFooter`, `DialogFooter` (and so `SheetFooter`, `PeekFooter` and `AlertDialog`) are action rows.
Not for toolbars of equal controls (use `Toolbar`), a segmented choice (`SegmentedControl`) or row
actions in a table (use the DataTable `actions` column).

Stacking is a container query, so the row adapts to its own width, not the viewport. It stacks
full width below 20rem; `stack="never"` opts out.

## When to use

- Any group of form, dialog, card or section actions: Cancel and Save, Delete and Close, Download and Send.
- Hint or status text that belongs with the actions ("Saved 2 minutes ago", a validation message) through `helper`.
- Replaces `<div className="flex flex-wrap gap-2">` wrapped around Buttons.

## When not to use

- Equal-weight controls in a toolbar — use Toolbar.
- Switching between views or modes — use SegmentedControl.
- Actions on a table row — use the DataTable `actions` column.
- Card and dialog bottoms already are action rows — use CardFooter, DialogFooter, SheetFooter.

## Keyboard

- Tab and Shift+Tab move through the buttons in visual order; the row adds no key handling of its own.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `helper` | `ReactNode` |  | Leading helper text at the inline start: a hint, a validation message or "Saved 2 minutes ago". It takes the free space and wraps above the actions when there is no room. |
| `stack` | `ActionRowStack` | `"auto"` | `auto` (default): below 20rem of container width the actions stack full width, in source order (primary last, at the bottom). `never` keeps one wrapping end-aligned row and adds no query container, so the row never depends on its parent's width (use it in shrink-to-fit parents). |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Primary last, right-aligned

Quiet actions first, a destructive action next, the primary action last. Direct Buttons are reordered if written in another order, and a development warning names the mistake.

Usage fragment · Supply the application values shown below.

```tsx
<ActionRow>
  <Button variant="outline">Download PDF</Button>
  <Button variant="secondary">Send reminder</Button>
  <Button>Record payment</Button>
</ActionRow>
```

### Helper text

The helper takes the free space at the inline start and moves above the actions when it does not fit.

Usage fragment · Supply the application values shown below.

```tsx
<ActionRow helper="Draft saved 2 minutes ago. Sending notifies 3 people.">
  <Button variant="secondary">Save draft</Button>
  <Button>Send</Button>
</ActionRow>
```

### Client billing card

CardFooter is an ActionRow: the card's actions are end-aligned with the primary last, with no hand-rolled flex row.

Usage fragment · Supply the application values shown below.

```tsx
<CardFooter helper="Last invoice sent 12 Nov">
  <Button variant="outline">Open Xero</Button>
  <Button>Create invoice</Button>
</CardFooter>
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `text-xs`

## Related

- [CardFooter](/design/components/card-footer.md)
- [DialogFooter](/design/components/dialog-footer.md)
- [SheetFooter](/design/components/sheet-footer.md)
- [Button](/design/components/button.md)
- [Toolbar](/design/components/toolbar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `helper`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "helper": {
      "x-kit": "node",
      "description": "Leading helper text at the inline start: a hint, a validation message or \"Saved 2 minutes ago\".\nIt takes the free space and wraps above the actions when there is no room."
    },
    "stack": {
      "type": "string",
      "enum": [
        "auto",
        "never"
      ],
      "description": "`auto` (default): below 20rem of container width the actions stack full width, in source order\n(primary last, at the bottom). `never` keeps one wrapping end-aligned row and adds no query\ncontainer, so the row never depends on its parent's width (use it in shrink-to-fit parents).",
      "default": "auto"
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `action-row/primary-last-right-aligned` — Quiet actions first, a destructive action next, the primary action last. Direct Buttons are reordered if written in another order, and a development warning names the mistake.
- `action-row/helper-text` — The helper takes the free space at the inline start and moves above the actions when it does not fit.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.

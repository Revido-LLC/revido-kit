# Toaster

> Bottom-center toasts (sonner) on the popover surface; call `toast()` from anywhere.

- Status: **stable**
- Category: Feedback
- Import: `import { Toaster, toast } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/toaster

Mount once near the app root; then call `toast("Saved")`,
`toast.success(…)`, `toast.error(…)` or `toast.promise(…)` from anywhere.
Bottom-center, popover surface, `z-toast`.

Use for brief, non-blocking feedback about something the user just did —
ideally with an Undo action instead of a confirm dialog. Not for errors
that need action (inline error or `AlertDialog`) or persistent state
(banner / empty state).

With a Content-Security-Policy without `unsafe-inline` its styles take the nonce of the page, from
`<meta property="csp-nonce" content="…">` or from a script that has one.

## When to use

- Brief confirmation of something the user just did (saved, sent, archived).
- Offering Undo instead of asking for confirmation.

## When not to use

- Errors the user must act on — show them inline or in an AlertDialog.
- Persistent state — use a banner or empty state.

## Keyboard

- Alt+T — focus the toast region
- Tab — reach toast actions

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### Kinds

Mount <Toaster /> once in the root layout.

Usage fragment · Supply the application values shown below.

```tsx
toast("Link copied");
toast.success("Proposal sent", { description: "Willow will get an email." });
toast.error("Couldn't save");
```

### Undo

Prefer undo over a confirm dialog for reversible actions.

Usage fragment · Supply the application values shown below.

```tsx
toast("Task archived", { action: { label: "Undo", onClick: restore } });
```

### Toaster at the app root

Mount one Toaster for the whole app, then call toast from any event handler.

Usage fragment · Supply the application values shown below.

```tsx
// Once, near the app root
<Toaster position="bottom-center" />

// Then in any event handler
toast.success("Invoice INV-204 sent");
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--radius-card` — Cards and panels. (0.75rem)
- `z-toast`

## Related

- [AlertDialog](https://kit.revido.co/components/alert-dialog.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string"
    },
    "position": {
      "type": "string",
      "enum": [
        "top-left",
        "top-right",
        "bottom-left",
        "bottom-right",
        "top-center",
        "bottom-center"
      ],
      "default": "bottom-center"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false
}
```

## Candidates

- `toaster/toaster-at-the-app-root` — Mount one Toaster for the whole app, then call toast from any event handler.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.

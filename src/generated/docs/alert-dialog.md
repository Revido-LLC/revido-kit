# AlertDialog

> Confirmation dialog (role alertdialog) with a required title and description; `destructive` for irreversible actions.

- Status: **beta**
- Category: Overlays
- Import: `import { AlertDialog } from "@revido-llc/kit";`
- Live docs: /design/components/alert-dialog

Confirmation dialog (`role="alertdialog"`) for decisions that need an
explicit answer — usually before something destructive. Small, never closes
on backdrop click, sits above other dialogs, and focuses the safe action.

Use with a `DialogTrigger` or `isOpen`. Not for forms or multi-step tasks
(use `Dialog`) and not for undoable actions (do it, then offer Undo in a toast).

## When to use

- Before an irreversible or costly action: delete, send to client, revoke access.
- When the user must explicitly choose before continuing.

## When not to use

- Undoable actions — do it, then offer Undo in a toast.
- Forms or multi-step tasks — use Dialog.

## Keyboard

- Escape — cancel
- Tab — move between Cancel and Confirm (Cancel is focused first)
- Hold to confirm: hold Space or Enter on the confirm button for the full duration; release early to cancel

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `description` (required) | `ReactNode` |  | What happens and whether it can be undone. Required. |
| `title` (required) | `ReactNode` |  | The question or statement, e.g. "Delete this project?". Required. |
| `cancelLabel` | `ReactNode` | `"Cancel"` | Cancel button label. Default "Cancel". |
| `children` | `ReactNode` |  | Optional extra content (e.g. a list of affected items). |
| `className` | `string` |  |  |
| `confirmLabel` | `ReactNode` |  | Confirm button label. Default "Confirm" ("Delete" when `destructive`). |
| `confirmMode` | `"click" \| "hold"` | `"click"` | How the confirm button is activated. `click` (default) is a normal press; `hold` requires pressing and holding it for `holdDurationMs` while a fill shows progress (or holding Space/Enter) — for irreversible actions like Delete. Releasing early cancels. Screen-reader activation (no hold possible) confirms immediately. |
| `defaultOpen` | `boolean` |  |  |
| `destructive` | `boolean` | `false` | Irreversible action: the confirm button uses the `danger` variant. |
| `holdDurationMs` | `number` | `1200` | Hold time in milliseconds for `confirmMode="hold"`. |
| `isOpen` | `boolean` |  | Controlled open state (only when not inside a `DialogTrigger`). |
| `onCancel` | `(() => void)` |  | Runs when the user cancels: the Cancel button, or Escape when controlled with `isOpen`. Inside a `DialogTrigger`, Escape is reported by the trigger's `onOpenChange`. |
| `onConfirm` | `(() => void \| Promise<unknown>)` |  | Runs on confirm. Return a promise to keep the dialog open with a loading button until it settles; it closes on success and stays open on rejection (show the error yourself — the rejection is not swallowed). |
| `onOpenChange` | `((isOpen: boolean) => void)` |  |  |

## Examples

### Destructive

Danger confirm, Cancel focused, never closes on backdrop click.

```tsx
<DialogTrigger>
  <Button variant="danger">Delete project</Button>
  <AlertDialog
    destructive
    title="Delete Website redesign?"
    description="Its 48 tasks are removed for everyone. This can't be undone."
    confirmLabel="Delete project"
    onConfirm={deleteProject}
  />
</DialogTrigger>
```

### Hold to confirm

confirmMode="hold": press and hold the confirm button (mouse, touch, or Space/Enter) until the fill completes. Releasing early cancels. For irreversible actions where a stray click must not be enough.

```tsx
<AlertDialog
  destructive
  confirmMode="hold"
  holdDurationMs={1200} // default
  title="Delete Website redesign?"
  description="Its 48 tasks are removed for everyone. This can't be undone."
  confirmLabel="Delete project"
  onConfirm={deleteProject}
/>
```

### Async confirm

Return a promise from onConfirm: the button shows a spinner and the dialog closes when it resolves.

```tsx
<AlertDialog
  title="Send proposal to Acme?"
  description="The client gets an email with a link to review and sign."
  confirmLabel="Send"
  onConfirm={() => sendProposal(id)}
/>
```

## Tokens

- `--popover` — Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--overlay` — Modal backdrop. (oklch(0.13 0.0044 75 / 45%) / dark oklch(0.13 0.0044 75 / 60%))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.6 0.15 27 / 10%) / dark oklch(0.65 0.15 27 / 18%))
- `z-confirmation`

## Related

- [Dialog](/design/components/dialog.md)
- [Button](/design/components/button.md)
- HoldToConfirmButton (not in the Kit yet)
- [Toaster](/design/components/toaster.md)

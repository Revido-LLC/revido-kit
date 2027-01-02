# AlertDialog

> Confirmation dialog (role alertdialog) with a required title and description; `danger` for irreversible actions.

- Status: **stable**
- Category: Overlays
- Import: `import { AlertDialog } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/alert-dialog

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
| `cancelLabel` | `ReactNode` |  | Cancel button label. Default "Cancel". |
| `children` | `ReactNode` |  | Optional extra content (e.g. a list of affected items). |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `closeOnConfirm` | `boolean` | `true` | Close after onConfirm resolves. Set false when the app closes only after a successful save. |
| `confirmLabel` | `ReactNode` |  | Confirm button label. Default "Confirm" ("Delete" when `danger`). |
| `confirmMode` | `"click" \| "hold"` | `"click"` | How the confirm button is activated. `click` (default) is a normal press; `hold` requires pressing and holding it for `holdDurationMs` while a fill shows progress (or holding Space/Enter) — for irreversible actions like Delete. Releasing early cancels. Screen-reader activation (no hold possible) confirms immediately. |
| `danger` | `boolean` | `false` | Irreversible action: the confirm button uses the `danger` variant. |
| `defaultOpen` | `boolean` |  | Starts open, when uncontrolled. |
| `finalFocusRef` | `RefObject<HTMLElement>` |  | Element to restore focus to when it closes, for when the one that opened it is gone by then, such as a deleted row. |
| `holdDurationMs` | `number` | `1200` | Hold time in milliseconds for `confirmMode="hold"`. |
| `isConfirmDisabled` | `boolean` | `false` | Block confirmation for validation/stale previews while Cancel and body controls remain usable. |
| `isOpen` | `boolean` |  | Controlled open state (only when not inside a `DialogTrigger`). |
| `isPending` | `boolean` | `false` | App-owned pending work. Disables Cancel/Confirm and Escape while a save runs. |
| `onCancel` | `(() => void)` |  | Runs when the user cancels: the Cancel button, or Escape when controlled with `isOpen`. Inside a `DialogTrigger`, Escape is reported by the trigger's `onOpenChange`. |
| `onConfirm` | `(() => void \| Promise<unknown>)` |  | Runs on confirm. Return a promise to keep the dialog open with a loading button until it settles; it closes on success. When it throws or rejects the dialog stays open; take the error with `onError`, or it stays an unhandled rejection. |
| `onError` | `((error: unknown) => void)` |  | Takes the error of a failed `onConfirm`, to show your own message: in `children`, or as a toast. The dialog stays open, so the person can try again. |
| `onOpenChange` | `((isOpen: boolean) => void)` |  | Called when it opens or closes. |

## Examples

### Asking from code

`useConfirm` opens the same dialog without a trigger or an open state and answers true or false. Give `onConfirm` the work itself to keep the dialog open with a loading button until it is done. When the work fails the dialog stays open and says so; `onError` takes the error instead, for a message of your own.

Usage fragment · Supply the application values shown below.

```tsx
const confirm = useConfirm();

async function removeComment() {
  const isDeleted = await confirm({
    danger: true,
    title: "Delete this comment?",
    description: "It is removed for everyone. This can't be undone.",
    onConfirm: () => api.deleteComment(comment.id),
    onError: () => toast.error("Couldn't delete the comment. Try again."), // optional
    finalFocusRef: listRef, // optional: where focus goes when the button that asked is gone
  });
  if (isDeleted) toast.success("Comment deleted");
}
```

### Destructive

Danger confirm, Cancel focused, never closes on backdrop click.

Usage fragment · Supply the application values shown below.

```tsx
<DialogTrigger>
  <Button variant="danger">Delete project</Button>
  <AlertDialog
    danger
    title="Delete Website redesign?"
    description="Its 48 tasks are removed for everyone. This can't be undone."
    confirmLabel="Delete project"
    onConfirm={deleteProject}
  />
</DialogTrigger>
```

### Hold to confirm

confirmMode="hold": press and hold the confirm button (mouse, touch, or Space/Enter) until the fill completes. Releasing early cancels. For irreversible actions where a stray click must not be enough.

Usage fragment · Supply the application values shown below.

```tsx
<AlertDialog
  danger
  confirmMode="hold"
  holdDurationMs={1200} // default
  title="Delete Website redesign?"
  description="Its 48 tasks are removed for everyone. This can't be undone."
  confirmLabel="Delete project"
  onConfirm={deleteProject}
/>
```

### Async confirm

Return a promise from onConfirm: the button shows a spinner and the dialog closes when it resolves. When it fails the dialog stays open and `onError` takes the error, for a message of your own.

Usage fragment · Supply the application values shown below.

```tsx
<AlertDialog
  title="Send proposal to Willow?"
  description="The client gets an email with a link to review and sign."
  confirmLabel="Send"
  onConfirm={() => sendProposal(id)}
  onError={() => toast.error("Couldn't send the proposal. Try again.")}
/>
```

### Leave without saving

Name both buttons after what they do, so nobody has to work out what Cancel would cancel.

Usage fragment · Supply the application values shown below.

```tsx
<DialogTrigger>
  <Button variant="outline">Close proposal</Button>
  <AlertDialog
    danger
    title="Leave without saving?"
    description="Your changes to the Harbor Studio proposal will be lost."
    confirmLabel="Discard changes"
    cancelLabel="Keep editing"
  />
</DialogTrigger>
```

### App-owned persistence

Both actions and Escape are disabled while saving. A handled failure stays open; the app closes only after persistence succeeds.

Usage fragment · Supply the application values shown below.

```tsx
<AlertDialog isOpen={open} onOpenChange={setOpen} isPending={pending} closeOnConfirm={false}
  title="Delete file?" description="The file will be removed." onConfirm={async () => {
    setPending(true);
    try { await deleteFile(); setOpen(false); } catch (error) { showError(error); }
    finally { setPending(false); }
  }} />
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--overlay` — Role: modal backdrop tier below dialog panels. Modal backdrop. (oklch(0.13 0.0044 75 / 45%) / dark oklch(0.13 0.0044 75 / 60%))
- `--destructive-subtle` — Soft destructive tint for badges, callouts and the soft-tint danger button. (oklch(0.68 0.15 27 / 12%) / dark oklch(0.65 0.15 27 / 18%))
- `z-modal`

## Related

- [Dialog](https://kit.revido.co/components/dialog.md)
- [Button](https://kit.revido.co/components/button.md)
- [HoldToConfirmButton](https://kit.revido.co/components/hold-to-confirm-button.md)
- [Toaster](https://kit.revido.co/components/toaster.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `description`, `children`, `confirmLabel`, `cancelLabel`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "title": {
      "x-kit": "node",
      "description": "The question or statement, e.g. \"Delete this project?\". Required."
    },
    "description": {
      "x-kit": "node",
      "description": "What happens and whether it can be undone. Required."
    },
    "children": {
      "x-kit": "node",
      "description": "Optional extra content (e.g. a list of affected items)."
    },
    "confirmLabel": {
      "x-kit": "node",
      "description": "Confirm button label. Default \"Confirm\" (\"Delete\" when `danger`)."
    },
    "cancelLabel": {
      "x-kit": "node",
      "description": "Cancel button label. Default \"Cancel\"."
    },
    "danger": {
      "type": "boolean",
      "description": "Irreversible action: the confirm button uses the `danger` variant.",
      "default": false
    },
    "confirmMode": {
      "type": "string",
      "enum": [
        "click",
        "hold"
      ],
      "description": "How the confirm button is activated. `click` (default) is a normal press;\n`hold` requires pressing and holding it for `holdDurationMs` while a fill\nshows progress (or holding Space/Enter) — for irreversible actions like\nDelete. Releasing early cancels. Screen-reader activation (no hold possible)\nconfirms immediately.",
      "default": "click"
    },
    "holdDurationMs": {
      "type": "number",
      "description": "Hold time in milliseconds for `confirmMode=\"hold\"`.",
      "default": 1200
    },
    "isPending": {
      "type": "boolean",
      "description": "App-owned pending work. Disables Cancel/Confirm and Escape while a save runs.",
      "default": false
    },
    "isConfirmDisabled": {
      "type": "boolean",
      "description": "Block confirmation for validation/stale previews while Cancel and body controls remain usable.",
      "default": false
    },
    "closeOnConfirm": {
      "type": "boolean",
      "description": "Close after onConfirm resolves. Set false when the app closes only after a successful save.",
      "default": true
    },
    "isOpen": {
      "type": "boolean",
      "description": "Controlled open state (only when not inside a `DialogTrigger`)."
    },
    "defaultOpen": {
      "type": "boolean",
      "description": "Starts open, when uncontrolled."
    },
    "finalFocusRef": {
      "x-kit-unsupported": "React refs point to mounted objects; wire them in the app.",
      "description": "Element to restore focus to when it closes, for when the one that opened it is gone by then, such as a deleted row."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "title",
    "description"
  ]
}
```

### Events

```json
[
  {
    "name": "onConfirm",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onError",
    "payload": {
      "x-kit-unsupported": "unknown has no JSON value contract."
    }
  },
  {
    "name": "onCancel",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `alert-dialog/destructive` — Danger confirm, Cancel focused, never closes on backdrop click.
- `alert-dialog/hold-to-confirm` — confirmMode="hold": press and hold the confirm button (mouse, touch, or Space/Enter) until the fill completes. Releasing early cancels. For irreversible actions where a stray click must not be enough.
- `alert-dialog/leave-without-saving` — Name both buttons after what they do, so nobody has to work out what Cancel would cancel.

## Unsupported props

- `onConfirm` — Event handler; use component events/actions with an app binding.
- `onError.payload` — unknown has no JSON value contract.
- `onError` — Event handler; use component events/actions with an app binding.
- `onCancel` — Event handler; use component events/actions with an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `finalFocusRef` — React refs point to mounted objects; wire them in the app.

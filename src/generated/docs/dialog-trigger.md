# DialogTrigger

> Opens the `Dialog`, `Sheet`, `AlertDialog` or `Popover` placed next to its
trigger (a Kit `Button` or any React Aria pressable).

- Status: **stable**
- Category: Overlays
- Import: `import { DialogTrigger } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/dialog-trigger

Opens the `Dialog`, `Sheet`, `AlertDialog` or `Popover` placed next to its
trigger (a Kit `Button` or any React Aria pressable). Owns the open state;
pass `isOpen`/`onOpenChange` to control it.

## When to use

- Use DialogTrigger in Dialog.

## When not to use

- Use Dialog for the full pattern.

## Keyboard

- Escape — close
- Tab / Shift+Tab — cycle focus inside (trapped)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  |  |

See [Dialog](https://kit.revido.co/components/dialog.md) for the complete composition.

## Examples

### Destructive

Shows DialogTrigger in the Dialog pattern. Use it when composing that part of Dialog.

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

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--overlay` — Role: modal backdrop tier below dialog panels. Modal backdrop. (oklch(0.13 0.0044 75 / 45%) / dark oklch(0.13 0.0044 75 / 60%))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--shadow-dialog` — Dialogs, sheets and the peek panel. (0 4px 8px 0px oklch(0.25 0.02 75 / 6%), 0 24px 48px -8px oklch(0.25 0.02 75 / 20%) / dark 0 0 0 1px oklch(1 0 0 / 7%), 0 24px 48px -8px oklch(0 0 0 / 60%))
- `--radius-dialog` — Dialogs and sheets. (0.625rem)
- `z-modal`

## Related

- [AlertDialog](https://kit.revido.co/components/alert-dialog.md)
- [Sheet](https://kit.revido.co/components/sheet.md)
- [Popover](https://kit.revido.co/components/popover.md)
- [CommandDialog](https://kit.revido.co/components/command-dialog.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node"
    },
    "isOpen": {
      "type": "boolean"
    },
    "defaultOpen": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ]
}
```

### Events

```json
[
  {
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `dialog-trigger/sizes` — sm 400 · md 520 (default) · lg 640 · xl 800 · full (viewport minus overlay padding).
- `dialog-trigger/invoice-details` — Compose these parts when people read a record and then return to the page.

## Unsupported props

- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.

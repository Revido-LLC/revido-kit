# EditableTitle

> Inline record title — always-on input or click-to-edit for peek headers.

- Status: **beta**
- Category: Forms
- Import: `import { EditableTitle } from "@revido-llc/kit";`
- Live docs: /design/components/editable-title

Inline record title editor for peek headers and create forms.

`mode="input"` keeps the field always editable (create / expanded).
`mode="clickToEdit"` shows the title as text until clicked (compact peek).
Enter commits (blurs); Escape cancels edit mode in click-to-edit.

## When to use

- Record names in peek / sheet headers.
- Create forms where the name is the primary field.

## When not to use

- Ordinary form fields — use TextField.
- Read-only titles — use a plain heading.

## Keyboard

- Enter — commit (blur) in click-to-edit
- Escape — cancel edit mode in click-to-edit

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onChange` (required) | `(value: string) => void` |  |  |
| `value` (required) | `string` |  |  |
| `aria-label` | `string` |  | Accessible name when the visible value is empty. |
| `autoFocus` | `boolean` |  |  |
| `className` | `string` |  |  |
| `disabled` | `boolean` |  |  |
| `inputRef` | `Ref<HTMLTextAreaElement>` |  | Optional external ref to the textarea. |
| `mode` | `EditableTitleMode` | `"clickToEdit"` | Always-visible input, or click-to-edit (shows a button until activated). |
| `onBlur` | `(() => void)` |  |  |
| `onKeyDown` | `((event: KeyboardEvent<HTMLTextAreaElement>) => void)` |  |  |
| `placeholder` | `string` | `"Name…"` |  |

## Examples

### Click to edit

```tsx
<EditableTitle mode="clickToEdit" value={name} onChange={setName} />
```

### Always input

```tsx
<EditableTitle mode="input" value={name} onChange={setName} autoFocus />
```

## Tokens

- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))

## Related

- TextField (not in the Kit yet)
- [Sheet](/design/components/sheet.md)
- [Peek](/design/components/peek.md)

# SplitButton

> One pill with a primary action and a menu of related options. Reusable for copy, save, export, create and merge.

- Status: **beta**
- Category: Actions
- Import: `import { SplitButton } from "@revido-llc/kit";`
- Live docs: /design/components/split-button

A reusable primary-action-plus-options control: copy, save, export, create
or merge. Both parts share Button's pill, variant and size; the chevron
opens a Kit Menu at bottom end. Async actions get width-preserving pending
feedback, a transient success label and accessible error/toast feedback.

Use Button for a single action, Menu for options without a primary action,
and Select for choosing a form value. CopyPageMenu is the docs-page preset.

## When to use

- A frequent primary action with related alternatives: Save and close, export formats, or creation from a template.
- Async actions that need pending, success and error feedback without changing the control's width.
- Docs headers through the CopyPageMenu preset.

## When not to use

- A single action with no related alternatives — use Button.
- Options without a primary action — use Menu.
- Choosing a form value — use Select or ComboBox.

## Keyboard

- Tab — reach the primary action and chevron separately
- Enter / Space — run the focused action or open the menu
- ArrowDown / Alt+ArrowDown on either part — open options
- ArrowUp / ArrowDown in the menu — move between items
- Escape — close the menu and return focus to the chevron

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Ordinary Kit MenuItem, MenuSection and MenuSeparator children. |
| `label` (required) | `string` |  | Visible and accessible name of the primary action. |
| `errorMessage` | `string` | `"Unable to complete the action. Try again."` | Error announcement and Kit toast title. Default: "Unable to complete the action. Try again." |
| `href` | `string` |  | Navigate through the Kit router instead of running an action. |
| `icon` | `ReactNode` |  | Decorative leading icon. |
| `isDisabled` | `boolean` | `false` | Disable both segments. |
| `isPending` | `boolean` | `false` | Controlled pending state, in addition to pending promises. Keeps width and blocks presses. |
| `menuDisabled` | `boolean` | `false` | Disable only the options menu, including ArrowDown from the primary action. |
| `menuLabel` | `string` | `"More options"` | Accessible name of the chevron trigger and its menu. Default: "More options". |
| `onAction` | `((key: Key) => void \| Promise<void>)` |  | Optional menu action handler; returned promises share the primary action's feedback. |
| `onPress` | `(() => void \| Promise<void>)` |  | Run the primary action. A returned promise drives pending, success and error feedback. |
| `rel` | `string` |  | Link relationship when `href` is supplied. |
| `size` | `"xs" \| "sm" \| "md" \| "lg"` | `"md"` | Button height and typography. Default: `md` (32px). |
| `successLabel` | `string` | `"Done"` | Completion label shown with a check and announced for 1.5 seconds. Default: "Done". |
| `target` | `string` |  | Link target when `href` is supplied. |
| `variant` | `"outline" \| "primary" \| "secondary" \| "ghost"` | `"primary"` | Button intent. Default: `primary`. |
| `className` | `string` |  |  |

## Examples

### Variants and sizes

The same primary, secondary, outline and ghost intents and 24/28/32/36px heights as Button.

```tsx
<SplitButton label="Save" onPress={save} successLabel="Saved">
  <MenuItem onAction={saveAndClose}>Save and close</MenuItem>
</SplitButton>
<SplitButton label="Export" variant="outline" size="sm" onPress={exportCSV}>
  <MenuItem onAction={exportPDF}>Export PDF</MenuItem>
</SplitButton>
```

### Feedback and disabled states

Press Save to try pending and success feedback. Errors restore the action label and show a Kit toast.

```tsx
<SplitButton label="Save" onPress={save} successLabel="Saved">
  <MenuItem>Save and close</MenuItem>
</SplitButton>
<SplitButton label="Save" isPending>…</SplitButton>
<SplitButton label="Save" isDisabled>…</SplitButton>
<SplitButton label="Save" menuDisabled onPress={save}>…</SplitButton>
```

### Copy page in docs

A SplitButton preset for docs pages; for any other primary-action-plus-options use SplitButton.

```tsx
<CopyPageMenu markdownUrl="/design/docs/split-button.md" />
```

### Save and create a deal

Keep the frequent action on the left; put alternate save paths and creation methods in the menu.

```tsx
<SplitButton label="Save" icon={<Save />} onPress={save} onAction={saveOption} successLabel="Saved">
  <MenuItem id="close">Save and close</MenuItem>
  <MenuItem id="template">Save as template</MenuItem>
</SplitButton>
<SplitButton label="Create deal" icon={<Plus />} onPress={createDeal} onAction={createOption} successLabel="Created">
  <MenuItem id="template">From template</MenuItem>
  <MenuItem id="ai" icon={<Sparkles />}>With AI</MenuItem>
</SplitButton>
```

### Export and merge

Format choices and merge strategies use ordinary menu items, sections and separators.

```tsx
<SplitButton label="Export" icon={<Download />} variant="outline" onPress={exportCSV} onAction={exportOption}>
  <MenuSection title="Download">
    <MenuItem id="csv">CSV</MenuItem>
    <MenuItem id="pdf">PDF</MenuItem>
  </MenuSection>
  <MenuSeparator />
  <MenuItem id="link">Copy link</MenuItem>
</SplitButton>
<SplitButton label="Merge" icon={<GitMerge />} variant="secondary" onPress={merge} onAction={mergeOption} successLabel="Merged">
  <MenuItem id="squash">Squash</MenuItem>
  <MenuItem id="rebase">Rebase</MenuItem>
</SplitButton>
```

## Tokens

- `--primary` — Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-hover` — Hovered primary fill. (oklch(0.48 0.2065 269.41) / dark oklch(0.68 0.168 269.41))
- `--primary-foreground` — Text on primary fills. (oklch(1 0 75))
- `--secondary` — Secondary (neutral) control fill. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--input` — Form control border. (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 12%))
- `--popover` — Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)
- `--size-control` — Default control height. (2rem)

## Related

- [Button](/design/components/button.md)
- [Menu](/design/components/menu.md)
- [CopyPageMenu](/design/components/copy-page-menu.md)
- [Toaster](/design/components/toaster.md)

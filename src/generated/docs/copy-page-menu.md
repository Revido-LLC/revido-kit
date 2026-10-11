# CopyPageMenu

> A SplitButton preset for docs pages; for any other primary-action-plus-options use SplitButton.

- Status: **beta**
- Category: Actions
- Import: `import { CopyPageMenu } from "@revido-llc/kit";`
- Live docs: /design/components/copy-page-menu

A SplitButton preset for docs pages; for any other primary-action-plus-options use SplitButton.
Copies Markdown, opens its source in a new tab, or copies an AI instruction.
Use in documentation headers; use Button for copying a single value.

## When to use

- Documentation headers with a Markdown version of the current page.

## When not to use

- Other primary-action-plus-options controls — use SplitButton.
- Copying a single value — use a labelled Button.

## Keyboard

- Tab — move between the copy button and menu trigger
- Enter / Space — copy or open the menu
- ArrowDown / Alt+ArrowDown on either part — open the menu
- ArrowDown / ArrowUp in the menu — move between items
- Escape — close the menu and restore focus

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `markdownUrl` (required) | `string` |  | Markdown document to fetch, view and include in the agent instruction. |
| `agentInstruction` | `((absoluteUrl: string) => string)` | `(url) => `Read ${url} and follow it when building with Revido Kit.`` | Customize the instruction copied for agents. Receives an absolute Markdown URL. |
| `getMarkdown` | `(() => Promise<string>)` |  | Supply Markdown directly; by default the component fetches `markdownUrl`. |
| `label` | `string` | `"Copy page"` | Primary button label. Default: "Copy page". |
| `className` | `string` |  |  |

## Examples

### Documentation page

A SplitButton preset for docs pages; for any other primary-action-plus-options use SplitButton. The preset copies Markdown, opens its source, or copies an agent instruction.

```tsx
<CopyPageMenu markdownUrl="/design/docs/button.md" />
```

### Custom content and instruction

Provide Markdown already held by the page and customize what agents should do with the link.

```tsx
<CopyPageMenu
  label="Copy guide"
  markdownUrl="/docs/guide.md"
  getMarkdown={async () => markdown}
  agentInstruction={(url) => `Read ${url} before building the documentation header.`}
/>
```

## Tokens

- `--primary` — Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-hover` — Hovered primary fill. (oklch(0.48 0.2065 269.41) / dark oklch(0.68 0.168 269.41))
- `--primary-foreground` — Text on primary fills. (oklch(1 0 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--popover` — Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)

## Related

- [SplitButton](/design/components/split-button.md)
- [Button](/design/components/button.md)
- [Menu](/design/components/menu.md)

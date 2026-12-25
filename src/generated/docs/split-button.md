# SplitButton

> Primary action plus alternatives in one button: label names the action, onPress runs it (or href navigates), and children are MenuItem options dispatched through onAction.

- Status: **beta**
- Category: Actions
- Import: `import { SplitButton } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/split-button

A reusable primary-action-plus-options control: copy, save, export, create
or merge. Both parts share Button's corners, variant and size; the chevron
opens a Kit Menu at bottom end. Async actions get width-preserving pending
feedback, a transient success label and accessible error/toast feedback.

Use Button for a single action, Menu for options without a primary action,
and Select for choosing a form value.

## When to use

- A frequent primary action with related alternatives: Save and close, export formats, or creation from a template.
- Async actions that need pending, success and error feedback without changing the control's width.
- Set successLabel for async completion; isPending/isDisabled affect the primary action, while menuDisabled controls the alternatives.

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
| `errorMessage` | `string` |  | Error announcement and Kit toast title. Default: "Unable to complete the action. Try again." |
| `href` | `string` |  | Navigate through the Kit router instead of running an action. |
| `icon` | `ReactNode` |  | Decorative leading icon. |
| `isDisabled` | `boolean` | `false` | Disable both segments. |
| `isPending` | `boolean` | `false` | Controlled pending state, in addition to pending promises. Keeps width and blocks presses. |
| `menuDisabled` | `boolean` | `false` | Disable only the options menu, including ArrowDown from the primary action. |
| `menuLabel` | `string` |  | Accessible name of the chevron trigger and its menu. Default: "More options". |
| `onAction` | `((key: Key) => void \| Promise<void>)` |  | Optional menu action handler; returned promises share the primary action's feedback. |
| `onPress` | `(() => void \| Promise<void>)` |  | Run the primary action. A returned promise drives pending, success and error feedback. |
| `rel` | `string` |  | Link relationship when `href` is supplied. |
| `size` | `"xs" \| "sm" \| "md" \| "lg"` | `"md"` | Button height and typography. Default: `md` (32px). |
| `successLabel` | `string` |  | Completion label shown with a check and announced for 1.5 seconds. Default: "Done". |
| `target` | `string` |  | Link target when `href` is supplied. |
| `variant` | `"primary" \| "secondary" \| "outline" \| "ghost"` | `"primary"` | Button intent. Default: `primary`. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Variants and sizes

The same primary, secondary, outline and ghost intents and 24/28/32/36px heights as Button.

Usage fragment · Supply the application values shown below.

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

Usage fragment · Supply the application values shown below.

```tsx
<SplitButton label="Save" onPress={save} successLabel="Saved">
  <MenuItem>Save and close</MenuItem>
</SplitButton>
<SplitButton label="Save" isPending>…</SplitButton>
<SplitButton label="Save" isDisabled>…</SplitButton>
<SplitButton label="Save" menuDisabled onPress={save}>…</SplitButton>
```

### Copy page in docs

The docs-page pattern: copy the page as Markdown, with viewing it and handing it to an AI agent as options.

Usage fragment · Supply the application values shown below.

```tsx
<SplitButton label="Copy page" icon={<Copy />} successLabel="Copied" menuLabel="More page actions" onPress={copyMarkdown}>
  <MenuItem id="copy-markdown" leading={{ kind: "icon", icon: <Copy /> }} description="Copy the full page to your clipboard.">Copy as Markdown</MenuItem>
  <MenuItem id="view-markdown" leading={{ kind: "icon", icon: <ExternalLink /> }} href={markdownUrl} target="_blank">View as Markdown</MenuItem>
  <MenuItem id="copy-agent-link" leading={{ kind: "icon", icon: <Link /> }} description="Copy an instruction with this page's Markdown URL.">Copy link for AI agents</MenuItem>
</SplitButton>
```

### Save and create a deal

Keep the frequent action on the left; put alternate save paths and creation methods in the menu.

Usage fragment · Supply the application values shown below.

```tsx
<SplitButton label="Save" icon={<Save />} onPress={save} onAction={saveOption} successLabel="Saved">
  <MenuItem id="close">Save and close</MenuItem>
  <MenuItem id="template">Save as template</MenuItem>
</SplitButton>
<SplitButton label="Create deal" icon={<Plus />} onPress={createDeal} onAction={createOption} successLabel="Created">
  <MenuItem id="template">From template</MenuItem>
  <MenuItem id="ai" leading={{ kind: "icon", icon: <Sparkles /> }}>With AI</MenuItem>
</SplitButton>
```

### Export and merge

Format choices and merge strategies use ordinary menu items, sections and separators.

Usage fragment · Supply the application values shown below.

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

### Main action as a link

Pass href when the main action opens a page, and keep the other ways to start in the menu.

Usage fragment · Supply the application values shown below.

```tsx
<SplitButton label="New invoice" href="/invoices/new">
  <MenuItem id="duplicate">Duplicate the last invoice</MenuItem>
  <MenuItem id="import">Import from a file</MenuItem>
</SplitButton>
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-hover` — Hovered primary fill. Derived from the brand so the label keeps AA contrast. (oklch(0.488 0.205 269.41))
- `--primary-foreground` — Role: contrasting text on the brand action fill tier. Text on primary fills. (oklch(1 0 75))
- `--secondary` — Role: neutral control fill tier, visible on popovers and dialogs. Secondary (neutral) control fill. Dark: one step above popovers, so it still shows in dialogs, sheets and menus. (oklch(0.95 0.0029 75) / dark oklch(0.31 0.007 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-button` — Buttons, icon buttons, segmented tabs and button toolbars. A full pill unless the theme sets radius.button. (9999px)
- `--size-control` — Default control height. (2rem)

## Related

- [Button](https://kit.revido.co/components/button.md)
- [Menu](https://kit.revido.co/components/menu.md)
- [Toaster](https://kit.revido.co/components/toaster.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `icon`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string",
      "description": "Visible and accessible name of the primary action."
    },
    "icon": {
      "x-kit": "node",
      "description": "Decorative leading icon."
    },
    "href": {
      "type": "string",
      "description": "Navigate through the Kit router instead of running an action."
    },
    "target": {
      "type": "string",
      "description": "Link target when `href` is supplied."
    },
    "rel": {
      "type": "string",
      "description": "Link relationship when `href` is supplied."
    },
    "children": {
      "x-kit": "node",
      "description": "Ordinary Kit MenuItem, MenuSection and MenuSeparator children."
    },
    "menuLabel": {
      "type": "string",
      "description": "Accessible name of the chevron trigger and its menu. Default: \"More options\"."
    },
    "variant": {
      "type": "string",
      "enum": [
        "primary",
        "secondary",
        "outline",
        "ghost"
      ],
      "description": "Button intent. Default: `primary`.",
      "default": "primary"
    },
    "size": {
      "type": "string",
      "enum": [
        "xs",
        "sm",
        "md",
        "lg"
      ],
      "description": "Button height and typography. Default: `md` (32px).",
      "default": "md"
    },
    "isPending": {
      "type": "boolean",
      "description": "Controlled pending state, in addition to pending promises. Keeps width and blocks presses.",
      "default": false
    },
    "successLabel": {
      "type": "string",
      "description": "Completion label shown with a check and announced for 1.5 seconds. Default: \"Done\"."
    },
    "errorMessage": {
      "type": "string",
      "description": "Error announcement and Kit toast title. Default: \"Unable to complete the action. Try again.\""
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disable both segments.",
      "default": false
    },
    "menuDisabled": {
      "type": "boolean",
      "description": "Disable only the options menu, including ArrowDown from the primary action.",
      "default": false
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
  "x-kit-aria": true,
  "required": [
    "label",
    "children"
  ]
}
```

### Events

```json
[
  {
    "name": "onPress",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onAction",
    "payload": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        }
      ]
    }
  }
]
```

## Candidates

- `split-button/feedback-and-disabled-states#save-2` — Press Save to try pending and success feedback. Errors restore the action label and show a Kit toast.
- `split-button/feedback-and-disabled-states#save-3` — Press Save to try pending and success feedback. Errors restore the action label and show a Kit toast.
- `split-button/main-action-as-a-link` — Pass href when the main action opens a page, and keep the other ways to start in the menu.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onAction` — Event handlers are not settable props; use component events/actions with an app binding.

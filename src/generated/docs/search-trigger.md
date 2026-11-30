# SearchTrigger

> The global search button: an icon-only circle that grows into a field-shaped button with a label and shortcut hint when its container is wide enough.

- Status: **beta**
- Category: Actions
- Import: `import { SearchTrigger } from "@revido/kit";`
- Live docs: /design/components/search-trigger

The global search front door: a circle with a centred search icon that, when its container is wide enough, grows into a
field-shaped button with the label and a shortcut hint. The collapse is a container query, so it follows the bar or panel
it sits in, not the viewport. Collapsed it is the same box as `Button size="icon-sm"`; the accessible name is `label` at
every width; the hint is hidden when collapsed. It opens your command palette or search (`onPress`); it owns no search data.

Put it in `PageBar`'s `search` slot, or in any element with a container (`@container`). Use `CommandTrigger` for an
always-expanded, field-shaped trigger that never collapses.

## When to use

- The app-wide search or command palette entry in a page bar or toolbar, where width varies from a phone to a wide desktop.
- It collapses with a container query, so the same trigger works in a bar, a side panel or a phone header with no className overrides.

## When not to use

- A search field that takes typed text in place — use SearchField.
- A field-shaped trigger that must always show its label — use CommandTrigger.
- Any other icon button — use Button size="icon-sm".

## Keyboard

- Enter or Space opens the palette; the shortcut hint is display only and does not register the shortcut.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` |  | Visible label when expanded; the accessible name at every width. |
| `disabledReason` | `string` |  | With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this reason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a non-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`. |
| `expandFrom` | `SearchTriggerExpandFrom` | `"2xl"` | Container width (Tailwind scale, rem) from which it expands from the icon circle. |
| `onPress` | `(() => void)` |  | React Aria press handler (mouse, touch, keyboard, screen reader). `onClick` works too, keyboard included. |
| `shortcut` | `string` |  | Keycap hint when expanded, e.g. `mod+k`; display only. |
| `width` | `SearchTriggerWidth` | `"md"` | Expanded width: 12, 16 or 20rem. |
| `className` | `string` |  | Placement only (width, position, flex/grid); use props for colour, type, spacing, size and shape. |

## Examples

### Collapses with its container

The same trigger in containers of 240px, 400px and 640px (expandFrom="md" is 28rem): a centred icon circle (the exact box of Button size=icon-sm), then a labelled field-shaped button with the shortcut hint.

Usage fragment · Supply the application values shown below.

```tsx
<SearchTrigger label="Search Revido" shortcut="mod+k" expandFrom="md" width="md" onPress={openPalette} />
```

### In the page bar

PageBar's search slot: the trigger collapses with the bar and only leaves below 22rem.

Usage fragment · Supply the application values shown below.

```tsx
<PageBar crumbs={crumbs} leading={<SidebarTrigger />} search={<SearchTrigger label="Search Revido" shortcut="mod+k" onPress={openPalette} />} trailing={<><NotificationBell /><AccountMenu /></>} />
```

## Tokens

- `size-control-height-sm`
- `border-input`
- `--background-control` — Resting background of every input-like control (oklch(1 0 75) / dark oklch(0.225 0.0059 75))

## Related

- [CommandTrigger](/design/components/command-trigger.md)
- [SearchField](/design/components/search-field.md)
- [PageBar](/design/components/page-bar.md)
- [Button](/design/components/button.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "disabledReason": {
      "type": "string",
      "description": "With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this\nreason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a\nnon-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`."
    },
    "label": {
      "type": "string",
      "description": "Visible label when expanded; the accessible name at every width."
    },
    "shortcut": {
      "type": "string",
      "description": "Keycap hint when expanded, e.g. `mod+k`; display only."
    },
    "expandFrom": {
      "type": "string",
      "enum": [
        "md",
        "lg",
        "xl",
        "2xl",
        "3xl",
        "4xl",
        "5xl"
      ],
      "description": "Container width (Tailwind scale, rem) from which it expands from the icon circle.",
      "default": "2xl"
    },
    "width": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg"
      ],
      "description": "Expanded width: 12, 16 or 20rem.",
      "default": "md"
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid); use props for colour, type, spacing, size and shape."
    },
    "disabled": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "required": [
    "label"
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
  }
]
```

## Candidates

- `search-trigger/collapses-with-its-container` — The same trigger in containers of 240px, 400px and 640px (expandFrom="md" is 28rem): a centred icon circle (the exact box of Button size=icon-sm), then a labelled field-shaped button with the shortcut hint. (documented: Prop onPress is not settable; use component events/actions.)

## Unsupported props

- `onPress` — Event handlers are not settable; use component events/actions.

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
| `label` (required) | `string` |  | The visible label when expanded and the accessible name at every width ("Search Revido"). |
| `disabledReason` | `string` |  | With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this reason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a non-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`. |
| `expandFrom` | `SearchTriggerExpandFrom` | `"2xl"` | The nearest query container width (a PageBar, or any `@container`) from which the trigger expands from an icon-only circle to a search-field-shaped button. Below it the trigger is exactly an `icon-sm` Button: square, centred, no padding. |
| `href` | `string` |  | Navigate on press through the Kit router (client-side in Next via NextKitProvider). |
| `loading` | `boolean` |  | Shows a spinner, keeps the width, and blocks presses. The button is natively disabled, so it drops keyboard focus; use `pending` for an action the person just started from the keyboard. |
| `onPress` | `(() => void)` |  | React Aria press handler (mouse, touch, keyboard, screen reader). `onClick` works too, keyboard included. |
| `onPressEnd` | `((event: PressEvent) => void)` |  | React Aria press end (release, pointer leaving the button, or key up). |
| `onPressStart` | `((event: PressEvent) => void)` |  | React Aria press start (pointer down, or Space/Enter down). Used by `HoldToConfirmButton`. |
| `pending` | `boolean` |  | An action is in flight. Sets `aria-busy="true"` and `aria-disabled="true"`, shows a spinner before the label, and ignores click, Enter and Space, but never sets `disabled`, so focus stays on the button the person pressed. Replace the label while it is set (for example "Checking outcome…"); the spinner is decorative and adds no name. With an `href` it renders as a non-link `button` and does not navigate. `loading` and `disabled` win over it; no effect with `asChild`. |
| `reloadDocument` | `boolean` |  | With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the page unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download or a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating, unfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a button. It brings `target`, `rel` and `download`, which apply only here: `target="_blank"` also adds `rel="noopener noreferrer"` (merged with your `rel`) and a screen-reader note that it opens in a new tab; `download` (true, or a file name) downloads the target. |
| `shortcut` | `string` |  | Shortcut hint shown as keycaps when expanded, e.g. `mod+k` (platform-aware). It does not register the shortcut. |
| `width` | `SearchTriggerWidth` | `"md"` | Expanded width: `sm` 12rem, `md` 16rem, `lg` 20rem. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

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
    "href": {
      "type": "string",
      "description": "Navigate on press through the Kit router (client-side in Next via NextKitProvider)."
    },
    "reloadDocument": {
      "type": "boolean",
      "description": "With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the\npage unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download\nor a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating,\nunfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a\nbutton.\n\nIt brings `target`, `rel` and `download`, which apply only here: `target=\"_blank\"` also adds\n`rel=\"noopener noreferrer\"` (merged with your `rel`) and a screen-reader note that it opens in a new tab;\n`download` (true, or a file name) downloads the target."
    },
    "loading": {
      "type": "boolean",
      "description": "Shows a spinner, keeps the width, and blocks presses. The button is natively disabled, so it drops keyboard focus; use `pending` for an action the person just started from the keyboard."
    },
    "pending": {
      "type": "boolean",
      "description": "An action is in flight. Sets `aria-busy=\"true\"` and `aria-disabled=\"true\"`, shows a spinner before the label,\nand ignores click, Enter and Space, but never sets `disabled`, so focus stays on the button the person pressed.\nReplace the label while it is set (for example \"Checking outcome…\"); the spinner is decorative and adds no name.\nWith an `href` it renders as a non-link `button` and does not navigate. `loading` and `disabled` win over it;\nno effect with `asChild`."
    },
    "disabledReason": {
      "type": "string",
      "description": "With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this\nreason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a\nnon-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`."
    },
    "label": {
      "type": "string",
      "description": "The visible label when expanded and the accessible name at every width (\"Search Revido\")."
    },
    "shortcut": {
      "type": "string",
      "description": "Shortcut hint shown as keycaps when expanded, e.g. `mod+k` (platform-aware). It does not register the shortcut."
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
      "description": "The nearest query container width (a PageBar, or any `@container`) from which the trigger expands from an icon-only\ncircle to a search-field-shaped button. Below it the trigger is exactly an `icon-sm` Button: square, centred, no padding.",
      "default": "2xl"
    },
    "width": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg"
      ],
      "description": "Expanded width: `sm` 12rem, `md` 16rem, `lg` 20rem.",
      "default": "md"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "target": {
      "type": "string"
    },
    "disabled": {
      "type": "boolean"
    },
    "form": {
      "type": "string"
    },
    "name": {
      "type": "string"
    },
    "type": {
      "type": "string",
      "enum": [
        "submit",
        "reset",
        "button"
      ]
    },
    "value": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        {
          "type": "number"
        }
      ]
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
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
  },
  {
    "name": "onPressStart",
    "payload": {
      "x-kit-unsupported": "PressEvent contains browser objects; bind the event in the app."
    }
  },
  {
    "name": "onPressEnd",
    "payload": {
      "x-kit-unsupported": "PressEvent contains browser objects; bind the event in the app."
    }
  }
]
```

## Candidates

- `search-trigger/collapses-with-its-container` — The same trigger in containers of 240px, 400px and 640px (expandFrom="md" is 28rem): a centred icon circle (the exact box of Button size=icon-sm), then a labelled field-shaped button with the shortcut hint. (documented: Prop onPress is not settable; use component events/actions.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressStart.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressStart` — Event handlers are not settable props; use component events/actions with an app binding.
- `onPressEnd.payload` — PressEvent contains browser objects; bind the event in the app.
- `onPressEnd` — Event handlers are not settable props; use component events/actions with an app binding.
